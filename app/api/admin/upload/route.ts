import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { errorResponse } from "@/lib/http";

/**
 * Signed server-side upload to Cloudinary. No SDK dependency — uses the
 * REST API with a SHA-1 signature built from the API secret.
 */

function parseCloudinaryUrl(url: string) {
  // cloudinary://<api_key>:<api_secret>@<cloud_name>
  const match = /^cloudinary:\/\/([^:]+):([^@]+)@([^/]+)$/.exec(url);
  if (!match) return null;
  return { apiKey: match[1], apiSecret: match[2], cloudName: match[3] };
}

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return errorResponse("Database is not configured.", 503);
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const cloudinary = process.env.CLOUDINARY_URL ? parseCloudinaryUrl(process.env.CLOUDINARY_URL) : null;
  if (!cloudinary) return errorResponse("CLOUDINARY_URL is not configured.", 503);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!form || !(file instanceof File)) return errorResponse("A file is required.", 400);

  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowed.includes(file.type)) return errorResponse("Only JPG, PNG, WebP and GIF images are allowed.", 400);
  if (file.size > 8 * 1024 * 1024) return errorResponse("Image must be 8 MB or smaller.", 400);

  const timestamp = String(Math.floor(Date.now() / 1000));
  const params = { timestamp, folder: "prompthussle", transformation: "q_auto:good" };
  const signature = createHash("sha1")
    .update(`${Object.entries(params).map(([k, v]) => `${k}=${v}`).sort().join("&")}${cloudinary.apiSecret}`)
    .digest("hex");

  const uploadForm = new FormData();
  uploadForm.append("file", file);
  uploadForm.append("api_key", cloudinary.apiKey);
  uploadForm.append("timestamp", timestamp);
  uploadForm.append("folder", params.folder);
  uploadForm.append("transformation", params.transformation);
  uploadForm.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudinary.cloudName}/image/upload`, {
    method: "POST",
    body: uploadForm,
  });
  const data = await res.json().catch(() => null) as { secure_url?: string; error?: { message?: string } } | null;

  if (!res.ok || !data?.secure_url) {
    return errorResponse(data?.error?.message ?? "Cloudinary upload failed.", 502);
  }

  return NextResponse.json({ url: data.secure_url });
}
