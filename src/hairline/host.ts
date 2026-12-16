/**
 * Hosts a Hairline figure inside React. A figure file is written for the
 * Hairline bench: it reads the global `HL` and registers itself by calling the
 * global `hairline(figure)`. This module provides both globals before the
 * figure is evaluated (it must be imported first), then hands the registered
 * figure to the React wrapper. The kernel is vendored, so nothing loads from a CDN.
 */
import HL from "../vendor/hairline/kernel.js";

export type HairlineRead = { textContent: string | null };
export type HairlineHandle = { set: (value: number) => void; destroy: () => void };
export type HairlineFigure = {
  name: string;
  means: string;
  rules: number[];
  range: [number, number, number];
  tour: Array<[number, number] | null> | null;
  mount: (ctx: { stage: HTMLElement; svg: SVGSVGElement; read: HairlineRead }, value: number) => HairlineHandle;
};

const figures = new Map<string, HairlineFigure>();

const g = globalThis as unknown as { HL: unknown; hairline: (f: HairlineFigure) => void };
g.HL = HL;
g.hairline = (figure: HairlineFigure) => {
  figures.set(figure.name, figure);
};

export const kernel = HL as {
  inject: (root: Document | ShadowRoot) => void;
  mk: (tag: string, attrs: Record<string, string>, parent: Element) => Element;
  tour: (stage: HTMLElement, stops: Array<[number, number] | null>, onStop?: (i: number) => void) => { stop: () => void };
};

export function getFigure(name: string): HairlineFigure {
  const f = figures.get(name);
  if (!f) throw new Error(`hairline: no figure named ${name}`);
  return f;
}
