import { getAttribution } from "../analytics/attribution";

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

// Address of the Google Apps Script web app (integrations/google-sheets).
// Without it the form stays in demo mode and sends nothing.
const ENDPOINT = (import.meta.env.VITE_INQUIRY_ENDPOINT as string | undefined)?.trim();
export const inquiriesLive = !!ENDPOINT;

export async function submitInquiry(inquiry: Inquiry): Promise<{ mode: "demo" | "sent" }> {
  if (!ENDPOINT) return { mode: "demo" };
  // text/plain keeps this a "simple" request: Apps Script cannot answer a
  // CORS preflight, but it does allow reading the JSON reply.
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      ...inquiry,
      ...getAttribution(),
      lang: inquiry.locale,
      page: location.href,
    }),
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const result = (await response.json()) as { ok?: boolean; error?: string };
  if (!result.ok) throw new Error(result.error ?? "rejected");
  return { mode: "sent" };
}
