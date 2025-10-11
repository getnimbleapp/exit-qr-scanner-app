import { useEffect, useState, useRef } from "react";

interface UseAutoResetOptions {
  callback: () => void;
  delay?: number;
  resetDependencies?: any[];
}

export function useAutoReset({
  callback,
  delay = 15000,
  resetDependencies = [],
}: UseAutoResetOptions) {
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);
  const callbackRef = useRef(callback);
  const depsKey = JSON.stringify(resetDependencies);

  // Keep callback ref up to date
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    // Clear existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Reset progress
    setProgress(0);
    const startTime = Date.now();

    // Start new interval
    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / delay) * 100, 100);
      setProgress(newProgress);

      if (newProgress >= 100) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        callbackRef.current();
      }
    }, 50); // Update every 50ms for smooth animation

    // Cleanup on unmount or when dependencies change
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [delay, depsKey]);

  return { progress };
}