import { createClientFromRequest } from "npm:@base44/sdk@0.8.63";

const EDITOR_ROLES = ["super_admin", "admin", "manager"];
const MAX_FILE_URL_LENGTH = 2048;

const BLOG_SCHEMA = {
  type: "object",
  properties: {
    posts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          slug: { type: "string" },
          category: { type: "string" },
          excerpt: { type: "string" },
          content: { type: "string" },
          coverImage: { type: "string" },
          author: { type: "string" },
          publishDate: { type: "string" },
          metaTitle: { type: "string" },
          metaDescription: { type: "string" },
          tags: { type: "array", items: { type: "string" } },
          status: { type: "string" }
        }
      }
    }
  }
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const users = await base44.asServiceRole.entities.SiteUser.filter({ email: user.email });
    const siteUser = Array.isArray(users) ? users[0] : null;
    if (!siteUser || siteUser.active === false || !EDITOR_ROLES.includes(siteUser.role)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { fileUrl } = await req.json().catch(() => ({}));
    if (typeof fileUrl !== "string" || !fileUrl.startsWith("https://media.base44.com/") || fileUrl.length > MAX_FILE_URL_LENGTH) {
      return Response.json({ error: "Invalid uploaded file" }, { status: 400 });
    }

    const result = await base44.asServiceRole.integrations.Core.ExtractDataFromUploadedFile({
      file_url: fileUrl,
      json_schema: BLOG_SCHEMA
    });

    return Response.json({ output: result.output ?? null });
  } catch (error) {
    console.error("Blog import extraction failed:", error);
    return Response.json({ error: "Unable to extract blog posts from this file" }, { status: 500 });
  }
}
