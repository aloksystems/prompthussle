import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { persistFestivals, readFestivals } from "@/lib/repo-store";

export async function GET() {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const festivals = await readFestivals();
  return NextResponse.json({
    festivals: (festivals ?? []).map((name) => ({ id: name, name })),
  });
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const body = await request.json() as { name?: string };
  const name = body.name?.trim();
  if (!name || name.length > 60) {
    return NextResponse.json({ error: "Provide a valid festival name." }, { status: 400 });
  }
  const festivals = await readFestivals();
  if (festivals.some((festival) => festival.toLowerCase() === name.toLowerCase())) {
    return NextResponse.json({ error: "That festival already exists." }, { status: 400 });
  }
  await persistFestivals([...festivals, name]);
  revalidateTag("github-prompts");
  return NextResponse.json({ item: { id: name, name } }, { status: 201 });
}
