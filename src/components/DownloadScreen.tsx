import { useAutoReset } from "../hooks/useAutoReset";
import TimedButton from "./TimedButton";

type Props = {
  platform: "ios" | "android";
  onClose: () => void;
};

export default function DownloadScreen({ platform, onClose }: Props) {
  const title = platform === "ios" ? "Download iPhone App" : "Download Android App";
  const qrCodeSrc = platform === "ios"
    ? "/qr-nimble-ios-app.svg"
    : "/qr-nimble-android-app.svg";

  // Auto-close after 15 seconds
  const { progress } = useAutoReset({
    callback: onClose,
    delay: 15000,
  });

  return (
    <div className="stack-24" style={{ width: "100%", textAlign: "center" }}>
      <h1 className="title">{title}</h1>

      <div
        style={{
          width: "min(315px, 60vw)",
          height: "min(315px, 60vw)",
          margin: "32px auto",
          padding: "16px",
          background: "#fff",
          borderRadius: "20px",
          boxShadow: "0 10px 40px rgba(0,0,0,.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <img
          src={qrCodeSrc}
          alt={`${title} QR Code`}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      </div>

      <TimedButton variant="secondary" onClick={onClose} progress={progress}>
        Close
      </TimedButton>

      <div className="footerGap" />
    </div>
  );
}