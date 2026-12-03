import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { readPrompts } from "@/lib/repo-store";

export async function GET() {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const prompts = await readPrompts();
  const mostCopied = [...prompts]
    .sort((a, b) => (b.copies ?? 0) - (a.copies ?? 0))
    .slice(0, 5)
    .map((prompt) => ({ id: prompt.id, title: prompt.title, copies: prompt.copies ?? 0 }));
  return NextResponse.json({
    totalPrompts: prompts.length,
    weeklyViews: 0,
    mostCopied,
  });
}
