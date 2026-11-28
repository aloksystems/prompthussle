import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { databaseUnavailable, errorResponse } from "@/lib/http";
import { prisma } from "@/lib/prisma";

type Props = { params: { id: string } };

export async function DELETE(request: Request, { params }: Props) {
  if (!process.env.DATABASE_URL) return databaseUnavailable();
  const auth = await requireAdmin(request);
  if ("response" in auth) return auth.response;

  const existing = await prisma.comment.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!existing) return errorResponse("Comment not found.", 404);

  await prisma.comment.delete({ where: { id: params.id } });
  return new NextResponse(null, { status: 204 });
}
