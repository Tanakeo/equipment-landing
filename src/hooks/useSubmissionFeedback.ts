import { useEffect, useRef, useState } from "react";

export type SubmissionPhase = "idle" | "loading" | "success";

// The operation commits immediately; only its visual confirmation follows the
// reference's 1.6 s loading / 2 s success sequence. Errors never show a check.
export function useSubmissionFeedback() {
  const [phase, setPhase] = useState<SubmissionPhase>("idle");
  const busy = useRef(false);
  const mounted = useRef(false);
  const waits = useRef(new Map<ReturnType<typeof setTimeout>, () => void>());

  useEffect(() => {
    mounted.current = true;
    const pending = waits.current;
    return () => {
      mounted.current = false;
      for (const [timer, resolve] of pending) {
        clearTimeout(timer);
        resolve();
      }
      pending.clear();
    };
  }, []);

  function wait(ms: number) {
    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        waits.current.delete(timer);
        resolve();
      }, ms);
      waits.current.set(timer, resolve);
    });
  }

  async function run<T>(
    operation: () => T | Promise<T>,
    onSuccess: (result: T) => void,
    onError: (error: unknown) => void,
  ) {
    if (busy.current || !mounted.current) return;
    busy.current = true;
    setPhase("loading");
    const started = performance.now();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      const result = await operation();
      if (!mounted.current) return;
      const remaining = (reduced ? 0 : 1600) - (performance.now() - started);
      if (remaining > 0) await wait(remaining);
      if (!mounted.current) return;
      onSuccess(result);
      setPhase("success");
      await wait(2000);
    } catch (error) {
      if (mounted.current) onError(error);
    } finally {
      busy.current = false;
      if (mounted.current) setPhase("idle");
    }
  }

  return { phase, busy, run };
}
