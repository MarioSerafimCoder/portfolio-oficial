import {trackEvent} from '@/lib/analytics';

// Apps Script replies from a nested Google frame, not the outer iframe.
export function trustedContactReceipt(event: MessageEvent, frame: HTMLIFrameElement | null, token: string) {
  if (!token || !frame?.contentWindow || !event.source || event.source === window) return false;
  try {
    const host = new URL(event.origin).hostname;
    return (host === 'script.google.com' || host.endsWith('.googleusercontent.com')) && event.data?.source === 'mario-portfolio-contact' && event.data.token === token;
  } catch { return false; }
}

// Keep only a local digest and a random technical id, never visitor fields.
// The ten-minute window matches the existing backend's duplicate cache.
export async function contactRequestId(payloadKey: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payloadKey));
  const key = 'ms-contact-request:' + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
  try {
    const previous = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (previous?.id && previous.until > Date.now()) return previous.id as string;
    const id = crypto.randomUUID();
    sessionStorage.setItem(key, JSON.stringify({id, until: Date.now() + 600000}));
    return id;
  } catch { return crypto.randomUUID(); }
}

export function trackConfirmedLead(id: string, fallback: Set<string>) {
  if (!id || fallback.has(id)) return;
  fallback.add(id);
  try {
    if (sessionStorage.getItem(`ms-confirmed-lead:${id}`)) return;
    sessionStorage.setItem(`ms-confirmed-lead:${id}`, '1');
  } catch { /* The mounted form still deduplicates when storage is blocked. */ }
  trackEvent('generate_lead', {form_id: 'contact'});
}
