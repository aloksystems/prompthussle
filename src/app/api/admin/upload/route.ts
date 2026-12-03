import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { uploadPromptImage } from "@/lib/repo-store";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);

export async function POST(request: Request) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File) || !allowedTypes.has(file.type)) {
    return NextResponse.json({ error: "Choose a JPEG, PNG, WebP, AVIF, or GIF image." }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "Images must be 10 MB or smaller." }, { status: 413 });
  }
  try {
    const { path, url } = await uploadPromptImage(file);
    return NextResponse.json({ path, url }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not convert and upload the image." }, { status: 500 });
  }
}
