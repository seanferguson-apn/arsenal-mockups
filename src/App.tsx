import { Hero } from "./components/Hero";
import { IdeFlowVisualizer } from "./components/IdeFlowVisualizer";
import { Toast } from "./components/Toast";
import { useArsenalParams } from "./hooks/useArsenalParams";

export default function App() {
  const { params, live } = useArsenalParams();
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main id="main">
        <Hero params={params} live={live} />
        <IdeFlowVisualizer />
      </main>
      <footer className="foot">
        <div className="container foot-inner">
          <span>ARSENAL, the Appian rapid-engineering and AI sandbox</span>
          <span>{live ? "Connected to Appian" : "Local preview"}</span>
        </div>
      </footer>
      <Toast />
    </>
  );
}
