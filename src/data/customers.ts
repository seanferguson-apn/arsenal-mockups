/**
 * Trust-bar entries. Each emblem is a neutral monochrome placeholder, not an
 * official insignia. To use an official mark you have clearance to show:
 *   1. drop the file in src/assets/logos/ (monochrome SVG, currentColor fills)
 *   2. import it here, e.g. `import netcom from "../assets/logos/netcom.svg";`
 *   3. set `logo: netcom` on that entry; the emblem placeholder is then replaced.
 * Appian can also pass `customerLogos` (name + logoUrl) at runtime, which wins.
 *
 * Confirm every name with the program office before this page is shown outside the team.
 */

export type EmblemShape = "shield" | "star" | "chevron" | "signal" | "lens";

export type Customer = {
  id: string;
  name: string;
  /** Short form, used where width is tight. */
  short: string;
  emblem: EmblemShape;
  /** URL of an official SVG from src/assets/logos/, once you have one. */
  logo?: string;
};

export const CUSTOMERS: Customer[] = [
  { id: "peo-ent", name: "PEO Enterprise", short: "PEO Enterprise", emblem: "shield" },
  { id: "afc", name: "Army Futures Command", short: "Futures Command", emblem: "star" },
  { id: "amc", name: "U.S. Army Materiel Command", short: "Materiel Command", emblem: "chevron" },
  { id: "netcom", name: "NETCOM", short: "NETCOM", emblem: "signal" },
  { id: "inscom", name: "INSCOM", short: "INSCOM", emblem: "lens" },
];
