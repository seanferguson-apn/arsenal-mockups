import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

const fmt = new Intl.NumberFormat("en-US");
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * Counts up to `value`: from `startRatio` of it on mount, then from the last
 * value shown whenever `value` changes. Lands at once under reduced motion.
 * Re-mount it (a new `key`) to replay the count.
 */
export function NumberTicker({ value, duration = 900, startRatio = 0.86 }: { value: number; duration?: number; startRatio?: number }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(() => (reduced ? value : Math.round(value * startRatio)));
  const last = useRef(shown);

  useEffect(() => {
    if (reduced) {
      last.current = value;
      setShown(value);
      return;
    }
    const a = last.current, b = value, start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const v = Math.round(a + (b - a) * easeOut(t));
      last.current = v;
      setShown(v);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, reduced]);

  return <>{fmt.format(shown)}</>;
}
