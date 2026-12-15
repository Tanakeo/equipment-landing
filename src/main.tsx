import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { LocaleProvider } from "./i18n";
import { initAnalytics } from "./analytics";
import "./styles.css";
import "./effects.css";
import "./springy-input.css";
import "./rubber-dock.css";
import "./equipment-showcase.css";
import "./typography.css";
import "./loading-success.css";
import "./faq-carousel.css";
import "./review-dialog.css";
import "./process-tabs.css";
import "lenis/dist/lenis.css";
import "./premium.css";
import "./i18n/language-switcher.css";
import "./i18n/language.css";
initAnalytics();
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <LocaleProvider>
      <App />
    </LocaleProvider>
  </React.StrictMode>,
);
