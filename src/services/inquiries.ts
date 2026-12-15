import { getAttribution } from "../analytics";
import { ENDPOINT } from "../config";

export type Topic =
  | "consultation"
  | "launchCost"
  | "equipment"
  | "funding"
  | "investment";
export interface Inquiry {
  topic: Topic;
  name: string;
  contact: string;
  task: string;
  locale: string;
  // Spam protection: bots fill the hidden field and submit instantly.
  website: string;
  startedAt: number;
}

// Without the address (src/config.ts) the form stays in demo mode and sends nothing.
export const inquiriesLive = !!ENDPOINT;

export async function submitInquiry(inquiry: Inquiry): Promise<{ mode: "demo" | "sent" }> {
  if (!ENDPOINT) return { mode: "demo" };
  // text/plain keeps this a "simple" request: Apps Script cannot answer a
  // CORS preflight, but it does allow reading the JSON reply.
  const source = getAttribution();
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      ...inquiry,
      utm_source: source.utm_source,
      utm_medium: source.utm_medium,
      utm_campaign: source.utm_campaign,
      referrer: source.referrer,
      device: source.device,
      page: location.href,
    }),
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const result = (await response.json()) as { ok?: boolean; error?: string };
  if (!result.ok) throw new Error(result.error ?? "rejected");
  return { mode: "sent" };
}
