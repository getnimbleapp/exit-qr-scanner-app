import { useCallback, useRef, useState } from "react";
import CameraScanner from "./components/CameraScanner";
import ManualEntryScreen from "./components/ManualEntryScreen";
import ResultScreen from "./components/ResultScreen";
import DownloadScreen from "./components/DownloadScreen";
import type { VerifyStatus } from "./types";
import { api } from "./services/api";

export default function App() {
  const [status, setStatus] = useState<VerifyStatus>("idle");
  const [message, setMessage] = useState<string | undefined>(undefined);
  const verifyingRef = useRef(false); // debounce API calls
  const [userData, setUserData] = useState<Object | null>(null);
  const [downloadPlatform, setDownloadPlatform] = useState<"ios" | "android" | null>(null);

  // Audio refs for sound effects
  const successAudioRef = useRef<HTMLAudioElement | null>(null);
  const failedAudioRef = useRef<HTMLAudioElement | null>(null);

  const reset = useCallback(() => {
    verifyingRef.current = false;
    setMessage(undefined);
    setStatus("idle");
    setUserData(null);
  }, []);

  const startScan = useCallback(() => {
    setMessage(undefined);
    setStatus("scanning");
  }, []);

  const handleScanTimeout = useCallback(() => {
    // Return to idle after scan timeout
    reset();
  }, [reset]);

  const startManualEntry = useCallback(() => {
    setMessage(undefined);
    setStatus("manual");
  }, []);

  const openDownload = useCallback((platform: "ios" | "android") => {
    setDownloadPlatform(platform);
    // Always reset to idle when opening download screen
    reset();
  }, [reset]);

  const closeDownload = useCallback(() => {
    setDownloadPlatform(null);
  }, []);

  const handleApiResult = useCallback(
    (ok: boolean, msg?: string, userData?: Object) => {
      setMessage(msg);
      if (ok) {
        setUserData(userData ?? null);
        setStatus("success");
        // Play success sound
        if (!successAudioRef.current) {
          successAudioRef.current = new Audio('/sound-success.mp3');
        }
        successAudioRef.current.currentTime = 0;
        successAudioRef.current.play().catch(err => console.log('Audio play failed:', err));
      } else {
        setUserData(null);
        setStatus("error");
        // Play error sound
        if (!failedAudioRef.current) {
          failedAudioRef.current = new Audio('/sound-failed.mp3');
        }
        failedAudioRef.current.currentTime = 0;
        failedAudioRef.current.play().catch(err => console.log('Audio play failed:', err));
      }
    },
    []
  );

  const verifyToken = useCallback(
    async (token: string) => {
      if (verifyingRef.current) return;
      verifyingRef.current = true;

      try {
        // Parse QR code to extract order ID or order code
        let params: { orderId?: string; orderCode?: string } = {};

        // Try to extract orderId from { orderId: "xxx" } or { "orderId": "xxx" }
        // Support both with and without quotes around the key for backward compatibility
        const orderIdMatch = token.match(/["{]?\s*orderId\s*["}]?\s*:\s*"([^"]+)"/);
        if (orderIdMatch && orderIdMatch[1]) {
          params.orderId = orderIdMatch[1];
        } else if (token.startsWith('ORD-')) {
          // Check if it's ORD- format
          params.orderCode = token;
        } else {
          // Last attempt: try to parse as valid JSON
          try {
            const parsed = JSON.parse(token);
            if (parsed && typeof parsed === 'object' && parsed.orderId) {
              params.orderId = parsed.orderId;
            }
          } catch {
            // Ignore parse errors
          }
        }

        // Check if params is empty
        if (!params.orderId && !params.orderCode) {
          handleApiResult(false, "Oops, this is not Nimble QR code");
          return;
        }

        const res = await api.verifyOrder(params);
        handleApiResult(res.success, res.message, res.data);
      } catch (e) {
        handleApiResult(
          false,
          e instanceof Error ? e.message : "Network error"
        );
      } finally {
        setTimeout(() => {
          verifyingRef.current = false;
        }, 300); // allow retry
      }
    },
    [handleApiResult]
  );

  const submitOrder = useCallback(
    async (input: string) => {
      if (!input?.trim() || verifyingRef.current) return;
      verifyingRef.current = true;

      try {
        const trimmed = input.trim();
        const params = trimmed.startsWith('ORD-')
          ? { orderCode: trimmed }
          : { orderId: trimmed };

        const res = await api.verifyOrder(params);
        handleApiResult(res.success, res.message, res.data);
      } catch (e) {
        handleApiResult(
          false,
          e instanceof Error ? e.message : "Network error"
        );
      } finally {
        setTimeout(() => {
          verifyingRef.current = false;
        }, 300);
      }
    },
    [handleApiResult]
  );

  return (
    <div className="app">
      {/* Background decorative vectors */}
      <img
        src="/Vector 10.svg"
        alt=""
        className="bg-vector-left"
        aria-hidden="true"
      />
      <img
        src="/Vector 11.svg"
        alt=""
        className="bg-vector-right"
        aria-hidden="true"
      />

      {/* Logo */}
      <img src="/nimble-logo.svg" alt="Nimble" className="app-logo" />

      {/* Manual entry button - shown on idle and scanning screens */}
      {(status === "idle" || status === "scanning") && !downloadPlatform && (
        <button className="button-link" onClick={startManualEntry}>
          Enter Manually
        </button>
      )}

      {/* App Store and Google Play badges - shown when not on download screen */}
      {!downloadPlatform && (
        <div className="store-badges">
          <p className="store-badges-title">Get the app</p>
          <button
            onClick={() => openDownload("ios")}
            className="store-badge"
            aria-label="Download on the App Store"
          >
            <img src="/icon-appstore.svg" alt="" className="store-badge-icon" />
            <div className="store-badge-text">
              <span className="store-badge-small">Download on the</span>
              <span className="store-badge-large">App Store</span>
            </div>
          </button>
          <button
            onClick={() => openDownload("android")}
            className="store-badge"
            aria-label="Get it on Google Play"
          >
            <img src="/icon-playstore.svg" alt="" className="store-badge-icon" />
            <div className="store-badge-text">
              <span className="store-badge-small">GET IT ON</span>
              <span className="store-badge-large">Google Play</span>
            </div>
          </button>
        </div>
      )}

      <main className="container">
        {downloadPlatform ? (
          <DownloadScreen
            platform={downloadPlatform}
            onClose={closeDownload}
          />
        ) : (
          <>
            {(status === "idle" || status === "scanning") && (
              <CameraScanner
                mode={status}
                onMotionDetected={startScan}
                onQrScanned={verifyToken}
                onTimeout={handleScanTimeout}
              />
            )}

            {status === "manual" && (
              <ManualEntryScreen
                onSubmit={submitOrder}
                onCancel={reset}
                submitting={verifyingRef.current}
              />
            )}

            {status === "success" && (
              <ResultScreen ok responseData={userData} onReset={reset} />
            )}

            {status === "error" && (
              <ResultScreen ok={false} message={message} onReset={reset} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
