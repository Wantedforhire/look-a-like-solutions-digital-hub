import { createClientFromRequest } from "npm:@base44/sdk@0.8.63";

const NOTIFY_EMAIL = "rammarketinghead@gmail.com";
const MAX_SUBJECT_LENGTH = 120;
const MAX_BODY_LENGTH = 4000;

function toPlainText(value) {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_BODY_LENGTH);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const subject = toPlainText(payload.subject).slice(0, MAX_SUBJECT_LENGTH);
    const text = toPlainText(payload.body);

    if (!subject || !text) {
      return Response.json({ error: "Invalid notification payload" }, { status: 400 });
    }

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: NOTIFY_EMAIL,
      subject,
      text,
      category: "transactional",
    });

    return Response.json({ sent: true });
  } catch (error) {
    console.error("Form notification failed:", error);
    return Response.json({ error: "Unable to send notification" }, { status: 500 });
  }
}
