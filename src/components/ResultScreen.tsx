import { useAutoReset } from "../hooks/useAutoReset";
import TimedButton from "./TimedButton";

type Props = {
  ok: boolean;
  message?: string;
  responseData?: {
    data?: {
      userId?: {
        name?: string;
        [key: string]: any;
      };
      shopId?: {
        name?: string;
        [key: string]: any;
      };
      [key: string]: any;
    };
    [key: string]: any;
  } | null;
  onReset: () => void;
};

export default function ResultScreen({
  ok,
  message,
  responseData,
  onReset,
}: Props) {
  const userName = responseData?.data?.userId?.name || "valued customer";
  const shopName = responseData?.data?.shopId?.name || "our store";

  // Auto-reset after 15 seconds
  const { progress } = useAutoReset({
    callback: onReset,
    delay: 15000,
  });

  return (
    <div className="stack-24" style={{ width: "100%", textAlign: "center" }}>
      <h1 className="title">Scanning Result</h1>

      <div className={`resultIcon ${ok ? "success" : "error"}`}>
        {ok ? (
          <svg
            className="check"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="M20 6L9 17l-5-5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg
            className="cross"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="M18 6L6 18M6 6l12 12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      {ok ? (
        <p className="helper" style={{ fontSize: 18 }}>
          All good! Thank you <strong>{userName}</strong> for shopping with
          <br />
          {shopName} on Nimble
        </p>
      ) : (
        <p
          className="helper"
          style={{ fontSize: 22, maxWidth: 540, margin: "0 auto" }}
        >
          Hi! There&apos;s an issue with your order. Please see one of our team
          members to resolve this.
          <br />
          We apologize for the inconvenience.
          {message && (
            <>
              <br />
              <br />
              ({message})
            </>
          )}
        </p>
      )}

      <TimedButton variant="secondary" onClick={onReset} progress={progress}>
        {ok ? "Done" : "Try Again"}
      </TimedButton>
      <div className="footerGap" />
    </div>
  );
}
