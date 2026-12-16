/**
 * Bridge to the Appian UI SDK (Component Plug-in framework).
 *
 * Inside Appian, the plug-in's iframe exposes `window.Appian.Component`:
 *   - onNewValue(cb)          called with every parameter the SAIL component passes
 *   - saveValue(name, value)  writes a value back to a SAIL save-into target
 *
 * Outside Appian (`npm run dev`, a static preview) `window.Appian` is undefined:
 * the page then runs on the local preview values below, and actions show a
 * local status message instead of saving.
 */

export type CustomerLogo = {
  /** Display name, e.g. "NETCOM". */
  name: string;
  /** Optional URL of a monochrome SVG, e.g. a document URL from Appian. */
  logoUrl?: string;
};

export type ArsenalParams = {
  sandboxProcessesRan: number;
  aiActionsRan: number;
  interfacesCreated: number;
  customerLogos: CustomerLogo[] | null;
};

export type SailAction = "LAUNCH_SANDBOX" | "CONNECT_IDE" | (string & {});

type AppianComponent = {
  onNewValue: (cb: (values: Record<string, unknown>) => void) => void;
  saveValue: (name: string, value: unknown) => void;
  setValidations?: (messages: string[]) => void;
};

declare global {
  interface Window {
    Appian?: { Component?: AppianComponent };
  }
}

/** Shown during local development only; never presented as live data. */
export const PREVIEW_PARAMS: ArsenalParams = {
  sandboxProcessesRan: 14820,
  aiActionsRan: 92450,
  interfacesCreated: 1340,
  customerLogos: null,
};

const component = (): AppianComponent | undefined => window.Appian?.Component;

export const isInAppian = (): boolean => typeof component()?.onNewValue === "function";

const toCount = (v: unknown, fallback: number): number => {
  const n = typeof v === "string" ? Number(v.replace(/,/g, "")) : Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
};

const toLogos = (v: unknown): CustomerLogo[] | null => {
  if (!Array.isArray(v)) return null;
  const out = v
    .map((item): CustomerLogo | null => {
      if (typeof item === "string") return { name: item };
      if (item && typeof item === "object" && typeof (item as CustomerLogo).name === "string") {
        const { name, logoUrl } = item as CustomerLogo;
        return { name, logoUrl: typeof logoUrl === "string" ? logoUrl : undefined };
      }
      return null;
    })
    .filter((x): x is CustomerLogo => x !== null);
  return out.length ? out : null;
};

/** Merges raw SAIL parameters over the current values, ignoring anything malformed. */
export function normalize(raw: Record<string, unknown>, prev: ArsenalParams): ArsenalParams {
  return {
    sandboxProcessesRan: toCount(raw.sandboxProcessesRan, prev.sandboxProcessesRan),
    aiActionsRan: toCount(raw.aiActionsRan, prev.aiActionsRan),
    interfacesCreated: toCount(raw.interfacesCreated, prev.interfacesCreated),
    customerLogos: "customerLogos" in raw ? toLogos(raw.customerLogos) : prev.customerLogos,
  };
}

/**
 * Subscribes to SAIL parameters. Calls `cb` once at once (with preview values
 * outside Appian) and again on every new value from Appian.
 */
export function subscribe(cb: (params: ArsenalParams, live: boolean) => void): void {
  const c = component();
  if (!c) {
    cb(PREVIEW_PARAMS, false);
    return;
  }
  let current = PREVIEW_PARAMS;
  c.onNewValue((values) => {
    current = normalize(values ?? {}, current);
    cb(current, true);
  });
}

export type ActionResult = { sent: boolean; message: string };

type Listener = (result: ActionResult) => void;
const listeners = new Set<Listener>();

/** Lets the UI show a status message for every action, sent or previewed. */
export function onAction(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Sends a primary action back to SAIL as `selectedAction`. The SAIL component
 * receives `{ action, payload, at }` in its save-into target.
 */
export function triggerSailAction(action: SailAction, payload?: Record<string, unknown>): ActionResult {
  const value = { action, payload: payload ?? {}, at: new Date().toISOString() };
  const c = component();
  let result: ActionResult;
  if (c && typeof c.saveValue === "function") {
    c.saveValue("selectedAction", value);
    result = { sent: true, message: `Sent ${action} to Appian.` };
  } else {
    result = { sent: false, message: `Preview mode: ${action} would be sent to Appian as selectedAction.` };
    console.info("[ARSENAL preview] selectedAction", value);
  }
  listeners.forEach((fn) => fn(result));
  return result;
}
