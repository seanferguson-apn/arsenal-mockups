import type { CustomerLogo } from "../bridge/appian";
import { CUSTOMERS, type Customer, type EmblemShape } from "../data/customers";

/** Neutral monochrome placeholder emblems. Not official insignia: replace with cleared SVGs (src/data/customers.ts). */
function Emblem({ shape }: { shape: EmblemShape }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.25, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      {shape === "shield" && (
        <g {...common}>
          <path d="M12 2.8 19.5 5.6v6c0 4.6-3.2 8-7.5 9.6-4.3-1.6-7.5-5-7.5-9.6v-6z" />
          <path d="M12 7v9.5M8 10.5h8" />
        </g>
      )}
      {shape === "star" && (
        <g {...common}>
          <circle cx="12" cy="12" r="9.2" />
          <path d="m12 6.2 1.7 3.6 3.9.4-2.9 2.6.8 3.9-3.5-2-3.5 2 .8-3.9-2.9-2.6 3.9-.4z" />
        </g>
      )}
      {shape === "chevron" && (
        <g {...common}>
          <rect x="3" y="3" width="18" height="18" rx="3.5" />
          <path d="m7 10.5 5-3.5 5 3.5M7 15l5-3.5 5 3.5" />
        </g>
      )}
      {shape === "signal" && (
        <g {...common}>
          <circle cx="12" cy="14" r="1.6" />
          <path d="M8.2 10.6a5.3 5.3 0 0 1 7.6 0M5.4 7.9a9.3 9.3 0 0 1 13.2 0M12 15.6V21" />
        </g>
      )}
      {shape === "lens" && (
        <g {...common}>
          <path d="M2.8 12S6.3 5.8 12 5.8 21.2 12 21.2 12 17.7 18.2 12 18.2 2.8 12 2.8 12z" />
          <circle cx="12" cy="12" r="3.1" />
        </g>
      )}
    </svg>
  );
}

function Mark({ customer }: { customer: Customer }) {
  if (customer.logo) {
    return <img className="trust-logo" src={customer.logo} alt={customer.name} />;
  }
  return (
    <span className="trust-mark">
      <Emblem shape={customer.emblem} />
      <span className="trust-name">{customer.name}</span>
    </span>
  );
}

const SHAPES: EmblemShape[] = ["shield", "star", "chevron", "signal", "lens"];

/** Appian-supplied logos win; otherwise the local list in src/data/customers.ts. */
function resolve(fromAppian: CustomerLogo[] | null): Customer[] {
  if (!fromAppian) return CUSTOMERS;
  return fromAppian.map((c, i) => {
    const local = CUSTOMERS.find((l) => l.name.toLowerCase() === c.name.toLowerCase());
    return {
      id: `appian-${i}`,
      name: c.name,
      short: c.name,
      emblem: local?.emblem ?? SHAPES[i % SHAPES.length],
      logo: c.logoUrl ?? local?.logo,
    };
  });
}

export function CustomerLogosBar({ logos }: { logos: CustomerLogo[] | null }) {
  const customers = resolve(logos);
  return (
    <section className="trust" aria-labelledby="trust-title">
      <div className="container trust-inner">
        <h2 id="trust-title" className="trust-title">
          DEPLOYED ACROSS ARMY COMMANDS &amp; PROGRAMS
        </h2>
        <ul className="trust-list">
          {customers.map((c) => (
            <li key={c.id} className="trust-item">
              <Mark customer={c} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
