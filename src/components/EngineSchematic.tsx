import { useEffect, useRef, useState } from "react";
import { getFigure, kernel } from "../hairline/host";
import "../hairline/arsenal-rack.js";

/**
 * The hero's one Hairline figure: the ARSENAL sandbox engine as a rack of
 * module sleds that answers the pointer. The read-out names the sled.
 */
export function EngineSchematic() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [readout, setReadout] = useState("rest");

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const figure = getFigure("rack");
    kernel.inject(document);
    stage.setAttribute("data-hairline", figure.name);
    const svg = kernel.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage) as SVGSVGElement;
    let text: string | null = null;
    const read = {
      get textContent() { return text; },
      set textContent(v: string | null) { text = v == null ? "" : String(v); setReadout(text); },
    };
    const handle = figure.mount({ stage, svg, read }, figure.range[1]);
    return () => {
      handle.destroy();
      svg.remove();
    };
  }, []);

  return (
    <figure className="schematic">
      <div className="schematic-plate">
        <span className="schematic-tag" aria-hidden="true">engine</span>
        <span className="schematic-tag schematic-read" aria-live="polite">{readout === "rest" ? "rest" : readout}</span>
        <div
          ref={stageRef}
          className="schematic-stage"
          role="img"
          aria-label="The ARSENAL sandbox engine drawn as a chassis of six module sleds: data, records, SAIL, process, AI and API. Point at a sled to raise it."
        />
      </div>
      <figcaption className="schematic-caption">
        Six modules, one governed sandbox. Point at a sled to pull it.
      </figcaption>
    </figure>
  );
}
