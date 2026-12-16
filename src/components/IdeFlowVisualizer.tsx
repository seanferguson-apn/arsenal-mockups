import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { triggerSailAction } from "../bridge/appian";
import { IDES, ROUTE_STAGES, type IdeId } from "../data/ides";
import { useReducedMotion } from "../hooks/useReducedMotion";

type Beam = { id: string; d: string };

/** A soft horizontal S-curve from the right edge of `a` to the left edge of `b`, in `box` coordinates. */
function curve(box: DOMRect, a: DOMRect, b: DOMRect): string {
  const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top;
  const x2 = b.left - box.left, y2 = b.top + Math.min(b.height / 2, 120) - box.top;
  const mx = (x1 + x2) / 2;
  return `M${x1.toFixed(1)},${y1.toFixed(1)} C${mx.toFixed(1)},${y1.toFixed(1)} ${mx.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

export function IdeFlowVisualizer() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<IdeId>("claude-code");
  const [stage, setStage] = useState<number>(ROUTE_STAGES.length);
  const [beams, setBeams] = useState<{ ins: Beam[]; out: string | null }>({ ins: [], out: null });

  const gridRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<IdeId, HTMLButtonElement>());
  const firstRun = useRef(true);

  const ide = IDES.find((i) => i.id === active) ?? IDES[0];

  const measure = useCallback(() => {
    const grid = gridRef.current, hub = hubRef.current, result = resultRef.current;
    if (!grid || !hub || !result) return;
    if (getComputedStyle(grid).getPropertyValue("--beams").trim() !== "on") {
      setBeams({ ins: [], out: null });
      return;
    }
    const box = grid.getBoundingClientRect(), h = hub.getBoundingClientRect();
    const ins = IDES.flatMap((i) => {
      const el = nodeRefs.current.get(i.id);
      return el ? [{ id: i.id, d: curve(box, el.getBoundingClientRect(), h) }] : [];
    });
    setBeams({ ins, out: curve(box, h, result.getBoundingClientRect()) });
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (gridRef.current) ro.observe(gridRef.current);
    if (resultRef.current) ro.observe(resultRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // Each new IDE replays the route: prompt, guardrails, code generation, then the sandbox.
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (reduced) {
      setStage(ROUTE_STAGES.length);
      return;
    }
    setStage(0);
    const ids = [1, 2, 3].map((n) => window.setTimeout(() => setStage(n), n * 420));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [active, reduced]);

  const done = stage >= ROUTE_STAGES.length;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = IDES.length;
    const go = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!go) return;
    e.preventDefault();
    const next = IDES[(i + go + n) % n];
    setActive(next.id);
    nodeRefs.current.get(next.id)?.focus();
  };

  return (
    <section id="architecture" className="flow" aria-labelledby="flow-title">
      <div className="container">
        <div className="flow-intro">
          <h2 id="flow-title" className="flow-title">Bring any IDE. Ship into a governed sandbox.</h2>
          <p className="flow-lede">
            Prompts from your editor route through genai.mil, pass guardrails, and land as real Appian objects you review.
          </p>
        </div>

        <div className="flow-grid" ref={gridRef}>
          <svg className="flow-beams" aria-hidden="true" focusable="false">
            {beams.ins.map((b) => (
              <path key={b.id} d={b.d} className="beam" data-on={b.id === active ? "on" : "off"} />
            ))}
            {beams.ins.map((b) =>
              b.id === active ? <path key={`${b.id}-pulse`} d={b.d} className="beam-pulse" pathLength={100} /> : null,
            )}
            {beams.out && <path d={beams.out} className="beam" data-on={done ? "on" : "off"} />}
            {beams.out && done && <path key={`out-${active}`} d={beams.out} className="beam-pulse" pathLength={100} />}
          </svg>

          <div className="flow-col">
            <h3 className="flow-col-title" id="ide-title">Your IDE</h3>
            <div className="ide-list" role="radiogroup" aria-labelledby="ide-title">
              {IDES.map((i, n) => (
                <button
                  key={i.id}
                  ref={(el) => {
                    if (el) nodeRefs.current.set(i.id, el);
                    else nodeRefs.current.delete(i.id);
                  }}
                  type="button"
                  role="radio"
                  aria-checked={i.id === active}
                  tabIndex={i.id === active ? 0 : -1}
                  className="ide-node"
                  onClick={() => setActive(i.id)}
                  onKeyDown={(e) => onKey(e, n)}
                >
                  <span className="ide-name">{i.name}</span>
                  <span className="ide-via">{i.via}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flow-col flow-col-hub">
            <h3 className="flow-col-title">Routing</h3>
            <div className="hub" ref={hubRef}>
              <p className="hub-name">genai.mil</p>
              <p className="hub-prompt">
                <span className="sr-only">Prompt from {ide.name}: </span>
                {ide.prompt}
              </p>
              <ol className="hub-stages">
                {ROUTE_STAGES.map((s, n) => (
                  <li key={s.id} className="hub-stage" data-state={n < stage ? "done" : n === stage ? "now" : "next"}>
                    <span className="hub-stage-index" aria-hidden="true">{n + 1}</span>
                    <span>
                      <span className="hub-stage-name">{s.name}</span>
                      <span className="hub-stage-detail">{s.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="flow-col">
            <h3 className="flow-col-title">ARSENAL Appian sandbox</h3>
            <div className="result" ref={resultRef} aria-live="polite" aria-busy={!done} data-ready={done ? "on" : "off"}>
              <div className="result-row">
                <p className="result-kind">SAIL interface</p>
                <p className="result-name">{ide.sail.name}</p>
                <pre className="result-code"><code>{ide.sail.snippet}</code></pre>
              </div>
              <div className="result-row">
                <p className="result-kind">Process model</p>
                <p className="result-name">{ide.process.name}</p>
                <ol className="result-steps">
                  {ide.process.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>
              <div className="result-row">
                <p className="result-kind">AI action</p>
                <p className="result-name">{ide.aiAction.name}</p>
                <p className="result-detail">{ide.aiAction.detail}</p>
              </div>
              <div className="result-foot">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => triggerSailAction("CONNECT_IDE", { ide: ide.id, name: ide.name })}
                >
                  Connect {ide.name}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
