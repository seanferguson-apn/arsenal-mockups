import { useCallback, useEffect, useRef, useState } from "react";
import type { ArsenalParams } from "../bridge/appian";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { NumberTicker } from "./NumberTicker";

const INTERVAL = 3500;

type Metric = { key: keyof Pick<ArsenalParams, "sandboxProcessesRan" | "aiActionsRan" | "interfacesCreated">; label: string; unit: string };

const METRICS: Metric[] = [
  { key: "sandboxProcessesRan", label: "Sandbox processes ran", unit: "process runs" },
  { key: "aiActionsRan", label: "AI actions ran", unit: "AI action calls" },
  { key: "interfacesCreated", label: "Interfaces created", unit: "SAIL interfaces" },
];

/**
 * One environment figure at a time, rotating every 3.5s. Hover or focus pauses
 * it; the pills choose one. Under reduced motion it does not rotate on its own.
 */
export function TelemetryRotator({ params, live }: { params: ArsenalParams; live: boolean }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  useEffect(() => {
    if (paused || reduced || hidden) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % METRICS.length), INTERVAL);
    return () => window.clearTimeout(id);
  }, [index, paused, reduced, hidden]);

  const onBlur = useCallback((e: React.FocusEvent) => {
    if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setPaused(false);
  }, []);

  return (
    <div
      ref={rootRef}
      className="telemetry"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={onBlur}
      aria-roledescription="carousel"
      aria-label="Environment telemetry"
    >
      <div className="telemetry-head">
        <span>Environment telemetry</span>
        <span className="telemetry-source">{live ? "Live from Appian" : "Preview values"}</span>
      </div>

      <div className="telemetry-window" aria-live="off">
        {METRICS.map((m, i) => (
          <div
            key={m.key}
            className="telemetry-slide"
            data-state={i === index ? "on" : i === (index + METRICS.length - 1) % METRICS.length ? "out" : "in"}
            aria-hidden={i !== index}
            id={`telemetry-${m.key}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${METRICS.length}: ${m.label}`}
          >
            <span className="telemetry-value">
              {i === index ? <NumberTicker key={`${m.key}-${index}`} value={params[m.key]} /> : new Intl.NumberFormat("en-US").format(params[m.key])}
            </span>
            <span className="telemetry-label">{m.label}</span>
          </div>
        ))}
      </div>

      <div className="telemetry-pills" role="tablist" aria-label="Choose a figure">
        {METRICS.map((m, i) => (
          <button
            key={m.key}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls={`telemetry-${m.key}`}
            className="telemetry-pill"
            onClick={() => setIndex(i)}
          >
            <span className="sr-only">{m.label}</span>
            <span className="telemetry-pill-track" aria-hidden="true">
              <span
                className="telemetry-pill-fill"
                data-run={i === index && !paused && !reduced && !hidden ? "on" : i === index ? "full" : "off"}
                key={`${index}-${paused}`}
              />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
