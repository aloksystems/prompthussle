import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { databaseUnavailable } from "@/lib/http";

export async function GET(request: Request) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireUser(request);
  if ("response" in auth) return auth.response;
  return NextResponse.json({ user: auth.user });
}
