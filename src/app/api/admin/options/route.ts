import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { persistFestivals, persistTools, readFestivals, readTools } from "@/lib/repo-store";

export async function GET() {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const [festivals, tools] = await Promise.all([readFestivals(), readTools()]);
  return NextResponse.json({
    festivals: (festivals ?? []).map((name) => ({ id: name, name })),
    tools: (tools ?? []).map((name) => ({ id: name, name })),
  });
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const body = await request.json() as { kind?: string; name?: string };
  const name = body.name?.trim();
  if (!name || name.length > 60 || !["festival", "tool"].includes(body.kind ?? "")) {
    return NextResponse.json({ error: "Provide a valid category name and type." }, { status: 400 });
  }
  if (body.kind === "festival") {
    const festivals = await readFestivals();
    if (festivals.some((festival) => festival.toLowerCase() === name.toLowerCase())) {
      return NextResponse.json({ error: "That festival already exists." }, { status: 400 });
    }
    await persistFestivals([...festivals, name]);
  } else {
    const tools = await readTools();
    if (tools.some((tool) => tool.toLowerCase() === name.toLowerCase())) {
      return NextResponse.json({ error: "That tool already exists." }, { status: 400 });
    }
    await persistTools([...tools, name]);
  }
  revalidateTag("github-prompts");
  return NextResponse.json({ item: { id: name, name } }, { status: 201 });
}
