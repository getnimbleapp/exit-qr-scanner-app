import { useState } from "react";

type Props = {
  onSubmit: (orderId: string) => void;
  onCancel: () => void;
  submitting: boolean;
};

export default function ManualEntryScreen({
  onSubmit,
  onCancel,
  submitting,
}: Props) {
  const [orderId, setOrderId] = useState("");

  const handleSubmit = () => {
    if (orderId.trim()) {
      // Add ORD- prefix to the digits
      onSubmit(`ORD-${orderId.trim()}`);
    }
  };

  return (
    <div className="stack-24" style={{ width: "100%" }}>
      <h1 className="title">Enter Order ID Manually</h1>
      <p className="helper" style={{ fontSize: 22, marginTop: -8, width: 600 }}>
        If you're unable to scan the QR code, please enter the 13-digit Order
        ID from your Purchase Confirmation screen or Order Receipt.
      </p>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginTop: 32,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span style={{ fontSize: 18, fontWeight: 600, color: "#6a6f73" }}>
            ORD-
          </span>
          <input
            className="input"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="13-digit Order ID"
            value={orderId}
            onChange={(e) => {
              // Only allow digits, max 13 characters
              const value = e.target.value.replace(/\D/g, "").slice(0, 13);
              setOrderId(value);
            }}
            style={{ width: 320 }}
            autoFocus
          />
        </div>
        <button
          className="button"
          onClick={handleSubmit}
          disabled={orderId.length !== 13 || submitting}
        >
          Submit
        </button>
      </div>

      <button
        className="button-secondary"
        onClick={onCancel}
        style={{ marginTop: 16 }}
      >
        Cancel
      </button>

      <div className="footerGap" />
    </div>
  );
}