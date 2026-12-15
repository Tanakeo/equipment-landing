// Address of the Google Apps Script web app (integrations/google-sheets).
// Shared by the inquiry form and the visit statistics.
// Without it the form stays in demo mode and no statistics are sent.
export const ENDPOINT = (import.meta.env.VITE_INQUIRY_ENDPOINT as string | undefined)?.trim();
