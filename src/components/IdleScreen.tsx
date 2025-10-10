import Frame from "./Frame";

type Props = {
  onStart: () => void;
};

export default function IdleScreen({ onStart }: Props) {
  return (
    <div className="stack-24" style={{ width: "100%" }}>
      <h1 className="title">Scan Purchase Confirmation QR Code</h1>
      <p className="helper" style={{ fontSize: 22, marginTop: -8, width: 600 }}>
        Please position the QR code from your Purchase Confirmation screen over
        the scanning area.
      </p>

      <Frame />

      <div className="row">
        <button className="button" onClick={onStart}>
          Start
        </button>
        <button className="button" onClick={onStart}>
          Retry
        </button>
      </div>

      <div className="footerGap" />
    </div>
  );
}
