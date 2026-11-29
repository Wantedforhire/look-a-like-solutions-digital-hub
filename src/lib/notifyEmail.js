/**
 * HTML-entity escapes a value for safe interpolation into email HTML bodies.
 */
export function esc(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/**
 * Form notifications are delivered by authenticated entity-trigger workflows.
 * Keep this compatibility helper non-operational so public pages cannot spend
 * integration credits by directly invoking an email service.
 */
export async function sendFormNotificationEmail() {
  return undefined;
}