import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import DeferredMsalProvider from "./Components/DeferredMsalProvider";
// Bundled rather than linked from a CDN: the CDN link was swapped in with
// onload, so every page painted unstyled first and then re-flowed (FOUC/CLS).
// Vite merges it into the render-blocking stylesheet, keeping the same
// cascade order - Bootstrap first, app styles after.
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";
import App from "./App.jsx";

const rootElement = document.getElementById("root");
const app = (
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <DeferredMsalProvider>
          <App />
        </DeferredMsalProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);

if (rootElement.dataset.prerendered === "react") {
  hydrateRoot(rootElement, app);
} else {
  createRoot(rootElement).render(app);
}
