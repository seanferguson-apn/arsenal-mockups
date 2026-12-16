import { triggerSailAction, type ArsenalParams } from "../bridge/appian";
import { CustomerLogosBar } from "./CustomerLogosBar";
import { EngineSchematic } from "./EngineSchematic";
import { TelemetryRotator } from "./TelemetryRotator";

export function Hero({ params, live }: { params: ArsenalParams; live: boolean }) {
  return (
    <div className="opening">
      <header className="masthead">
        <div className="container masthead-inner">
          <a className="wordmark" href="#top" aria-label="ARSENAL home">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
              <path d="M10 2 18 17H2z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
              <path d="M6.2 12.6h7.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span>ARSENAL</span>
          </a>
          <nav aria-label="Primary">
            <a className="nav-link" href="#architecture">Architecture</a>
          </nav>
        </div>
      </header>

      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title" className="hero-title">Mission apps at the speed of need.</h1>
            <p className="hero-lede">
              A governed Appian sandbox where Army teams build with AI.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={() => triggerSailAction("LAUNCH_SANDBOX")}>
                Launch Sandbox
              </button>
              <a className="btn btn-secondary" href="#architecture">
                Explore Architecture
              </a>
            </div>
            <TelemetryRotator params={params} live={live} />
          </div>
          <div className="hero-figure">
            <EngineSchematic />
          </div>
        </div>
      </section>

      <CustomerLogosBar logos={params.customerLogos} />
    </div>
  );
}
