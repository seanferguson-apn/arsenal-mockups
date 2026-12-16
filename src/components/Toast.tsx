import { useEffect, useState } from "react";
import { onAction, type ActionResult } from "../bridge/appian";

/** Says what an action did: sent to Appian, or what it would send in preview. */
export function Toast() {
  const [msg, setMsg] = useState<(ActionResult & { n: number }) | null>(null);

  useEffect(() => {
    let n = 0;
    return onAction((r) => setMsg({ ...r, n: ++n }));
  }, []);

  useEffect(() => {
    if (!msg) return;
    const id = window.setTimeout(() => setMsg(null), 4200);
    return () => window.clearTimeout(id);
  }, [msg]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {msg && (
        <div key={msg.n} className="toast" data-sent={msg.sent ? "on" : "off"}>
          <span>{msg.message}</span>
          <button type="button" className="toast-close" onClick={() => setMsg(null)} aria-label="Dismiss">
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
              <path d="M2.5 2.5l7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
