import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from '@zxing/browser';
import { MotionDetector } from "../utils/motionDetection";

type Props = {
  mode: 'idle' | 'scanning';
  onMotionDetected: () => void;
  onQrScanned: (text: string) => void;
  onTimeout: () => void;
};

export default function CameraScanner({ mode, onMotionDetected, onQrScanned, onTimeout }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const qrReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const motionDetectorRef = useRef<MotionDetector | null>(null);
  const qrIntervalRef = useRef<number | null>(null);
  const motionIntervalRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const timerRef = useRef<number>(15);

  const [needsUserGesture, setNeedsUserGesture] = useState(false);

  // Initialize camera once
  useEffect(() => {
    let isMounted = true;

    const initCamera = async () => {
      try {
        console.log("📹 CameraScanner: Initializing camera...");

        // Try front camera first
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { exact: "user" } },
            audio: false,
          });
        } catch {
          console.log("⚠️ Front camera not available, using default");
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        if (!isMounted) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        if (!isMounted) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;

        // Attach stream to video
        if (videoRef.current && isMounted) {
          videoRef.current.srcObject = stream;

          // Try to play
          try {
            await videoRef.current.play();
            if (isMounted) {
              console.log("✅ CameraScanner: Camera started");
            }
          } catch (err: any) {
            if (!isMounted) return; // Component unmounted, ignore error

            if (err.name === 'NotAllowedError') {
              console.log("⏸️ CameraScanner: Autoplay blocked, waiting for user gesture");
              setNeedsUserGesture(true);
            } else if (err.name === 'AbortError') {
              // Play was interrupted, ignore (component likely unmounting)
              console.log("⚠️ CameraScanner: Play interrupted, ignoring");
            } else {
              throw err;
            }
          }
        }

        // Initialize QR reader
        qrReaderRef.current = new BrowserMultiFormatReader();
        motionDetectorRef.current = new MotionDetector(0.08);

      } catch (err) {
        console.error("❌ CameraScanner: Camera initialization failed:", err);
      }
    };

    initCamera();

    return () => {
      isMounted = false;
      console.log("🛑 CameraScanner: Cleaning up camera");

      // Stop camera
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Handle mode changes
  useEffect(() => {
    // Stop all intervals
    if (qrIntervalRef.current) {
      clearInterval(qrIntervalRef.current);
      qrIntervalRef.current = null;
    }
    if (motionIntervalRef.current) {
      clearInterval(motionIntervalRef.current);
      motionIntervalRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    // Reset motion detector
    if (motionDetectorRef.current) {
      motionDetectorRef.current.reset();
    }

    const captureFrame = () => {
      if (!videoRef.current) return null;
      const video = videoRef.current;

      if (video.readyState < video.HAVE_CURRENT_DATA || video.paused) {
        return null;
      }

      const canvas = document.createElement('canvas');
      canvas.width = 160;
      canvas.height = 120;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      try {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        return ctx.getImageData(0, 0, canvas.width, canvas.height);
      } catch {
        return null;
      }
    };

    if (mode === 'idle') {
      console.log("🟢 CameraScanner: Starting IDLE mode (motion detection)");

      // Motion detection only (500ms)
      motionIntervalRef.current = window.setInterval(() => {
        const frameData = captureFrame();
        if (!frameData) return;

        if (motionDetectorRef.current) {
          const motionDetected = motionDetectorRef.current.detectMotion(frameData);
          if (motionDetected) {
            console.log("🚀 Motion detected in IDLE! Switching to scanner...");
            onMotionDetected();
          }
        }
      }, 500);

    } else if (mode === 'scanning') {
      console.log("🔍 CameraScanner: Starting SCANNING mode (QR + motion + timer)");

      // Reset timer
      timerRef.current = 15;

      // QR Scanning (100ms)
      qrIntervalRef.current = window.setInterval(async () => {
        if (!videoRef.current) return;
        const video = videoRef.current;

        if (video.readyState < video.HAVE_CURRENT_DATA) return;

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        try {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/png');
          const result = await qrReaderRef.current?.decodeFromImageUrl(dataUrl);

          if (result) {
            console.log("✅ QR Code scanned:", result.getText());
            onQrScanned(result.getText());
          }
        } catch {
          // No QR code found
        }
      }, 100);

      // Motion detection (500ms) - resets timer
      motionIntervalRef.current = window.setInterval(() => {
        const frameData = captureFrame();
        if (!frameData) return;

        if (motionDetectorRef.current) {
          const motionDetected = motionDetectorRef.current.detectMotion(frameData);
          if (motionDetected) {
            console.log("🔄 Motion detected in SCANNING, resetting timer to 15s");
            timerRef.current = 15;
          }
        }
      }, 500);

      // Countdown timer (1s)
      timerIntervalRef.current = window.setInterval(() => {
        timerRef.current -= 1;

        if (timerRef.current <= 0) {
          console.log("⏱️ Scanner timeout");
          onTimeout();
        }
      }, 1000);
    }

    return () => {
      // Cleanup intervals when mode changes
      if (qrIntervalRef.current) clearInterval(qrIntervalRef.current);
      if (motionIntervalRef.current) clearInterval(motionIntervalRef.current);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [mode, onMotionDetected, onQrScanned, onTimeout]);

  // Handle user gesture
  const handleUserGesture = () => {
    if (needsUserGesture && videoRef.current) {
      videoRef.current.play()
        .then(() => {
          console.log("✅ CameraScanner: Video started after user gesture");
          setNeedsUserGesture(false);
        })
        .catch(err => {
          console.error("❌ Could not start video:", err);
        });
    }
  };

  return (
    <div
      style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}
      onClick={handleUserGesture}
      onTouchStart={handleUserGesture}
    >
      <h1 className="title" style={{ marginBottom: "24px" }}>Purchase Confirmation QR Code</h1>

      <div className="videoWrap" style={{ marginBottom: "24px" }}>
        {/* Video always running */}
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            transform: "scaleX(-1)"
          }}
        />

        {/* Overlay (solid background in idle, transparent in scanning) */}
        {mode === 'idle' && (
          <div
            style={{
              position: "absolute",
              top: -2,
              left: -2,
              width: "calc(100% + 4px)",
              height: "calc(100% + 4px)",
              background: "var(--bg)",
              pointerEvents: "none",
              zIndex: 1
            }}
          />
        )}

        {/* Corners (autofocus frame) */}
        <div className="corner tl" style={{ zIndex: 10 }} />
        <div className="corner tr" style={{ zIndex: 10 }} />
        <div className="corner bl" style={{ zIndex: 10 }} />
        <div className="corner br" style={{ zIndex: 10 }} />

        {/* Scanbar with animated line */}
        <div className="scanbar" style={{ zIndex: 5 }}>
          <div className="scanline" />
        </div>
      </div>

      <p className="camera-helper">
        {needsUserGesture ? (
          <>
            Tap anywhere to start...<br />
            (browser auto-play disabled)
          </>
        ) : (
          "Please position the QR code from your Purchase Confirmation screen over the scanning area."
        )}
      </p>
    </div>
  );
}
