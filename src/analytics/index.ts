import { GTM_ID } from "./config";
import { captureAttribution } from "./attribution";

type EventParams = Record<string, string | number | boolean>;
type DataLayerWindow = Window & { dataLayer?: unknown[] };

const enabled = /^GTM-[A-Z0-9]+$/.test(GTM_ID);
let started = false;

// Один раз при старте: создаёт dataLayer и подключает контейнер GTM.
export function initAnalytics() {
  if (started || typeof window === "undefined" || typeof document === "undefined") return;
  started = true;
  captureAttribution();
  if (!enabled) return;
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  document.head.appendChild(script);
}

// Только обезличенные параметры: имя, контакт и текст задачи сюда не передаются.
export function track(event: string, params?: EventParams) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const w = window as DataLayerWindow;
    (w.dataLayer = w.dataLayer || []).push({ event, ...params });
  } catch {}
}
