import { useCallback, useRef, useState } from "react";
import IdleScreen from "./components/IdleScreen";
import ScannerScreen from "./components/ScannerScreen";
import ManualEntryScreen from "./components/ManualEntryScreen";
import ResultScreen from "./components/ResultScreen";
import type { VerifyStatus } from "./types";
import { api } from "./services/api";

export default function App() {
  const [status, setStatus] = useState<VerifyStatus>("idle");
  const [message, setMessage] = useState<string | undefined>(undefined);
  const verifyingRef = useRef(false); // debounce API calls
  const [userData, setUserData] = useState<Object | null>(null);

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

  const startManualEntry = useCallback(() => {
    setMessage(undefined);
    setStatus("manual");
  }, []);

  const handleApiResult = useCallback(
    (ok: boolean, msg?: string, userData?: Object) => {
      setMessage(msg);
      if (ok) {
        setUserData(userData ?? null);
        setStatus("success");
      } else {
        setUserData(null);
        setStatus("error");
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
      setStatus("scanning"); // show spinner feel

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
      {(status === "idle" || status === "scanning") && (
        <button className="button-link" onClick={startManualEntry}>
          Can't scan? Enter Manually
        </button>
      )}

      <main
        className="container"
        onTouchStart={() => {
          /* ensures iOS treats as user-activated */
        }}
      >
        {status === "idle" && <IdleScreen onStart={startScan} />}

        {status === "scanning" && (
          <ScannerScreen onResult={verifyToken} onCancel={reset} />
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
      </main>
    </div>
  );
}
