import { createClientFromRequest } from "npm:@base44/sdk@0.8.63";

const NOTIFY_EMAIL = "rammarketinghead@gmail.com";
const TYPES = {
  contact: { entity: "ContactSubmission", title: "New Contact Submission", fields: ["name", "email", "phone", "company", "website", "serviceInterest", "monthlyBudget", "message"] },
  talent: { entity: "TalentApplication", title: "New Talent Application", fields: ["name", "email", "phone", "city", "skillArea", "experienceLevel", "portfolioUrl", "availability", "expectedPay", "whyNote"] },
  strategy: { entity: "StrategyCallRequest", title: "New Strategy Call Request", fields: ["name", "email", "phone", "company", "monthlyAdSpend", "primaryGoal", "preferredCallTime", "message"] },
  newsletter: { entity: "NewsletterSubscriber", title: "New Newsletter Subscriber", fields: ["email"] }
};

function clean(value) {
  return String(value ?? "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 1000);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user || user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const { type, recordId } = await req.json().catch(() => ({}));
    const config = TYPES[type];
    if (!config || typeof recordId !== "string" || !/^[a-f0-9]{24}$/i.test(recordId)) {
      return Response.json({ error: "Invalid notification request" }, { status: 400 });
    }

    const record = await base44.asServiceRole.entities[config.entity].get(recordId);
    if (!record) return Response.json({ error: "Record not found" }, { status: 404 });

    const text = [config.title, ...config.fields.map((field) => `${field}: ${clean(record[field]) || "—"}`)].join("\n");
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: NOTIFY_EMAIL,
      subject: config.title,
      text,
      category: "transactional"
    });

    return Response.json({ sent: true });
  } catch (error) {
    console.error("Submission notification failed:", error);
    return Response.json({ error: "Unable to send notification" }, { status: 500 });
  }
}
