import { errors, createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/http";

export type AppUser = {
  id: string;
  email: string;
  name: string | null;
  role: "USER" | "ADMIN";
  isPro: boolean;
};

type AuthResult = { user: AppUser | null; response?: NextResponse };
type NeonIdentity = JWTPayload & { email?: unknown; name?: unknown; id?: unknown };

let remoteJwks: ReturnType<typeof createRemoteJWKSet> | undefined;

function getJwks() {
  const url = process.env.NEON_AUTH_JWKS_URL;
  if (!url) throw new Error("NEON_AUTH_JWKS_URL must be configured.");
  remoteJwks ??= createRemoteJWKSet(new URL(url));
  return remoteJwks;
}

async function getProfile(payload: NeonIdentity): Promise<AppUser | null> {
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const authUserId = typeof payload.sub === "string" ? payload.sub : typeof payload.id === "string" ? payload.id : "";
  if (!email || !authUserId) return null;

  const profile = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: typeof payload.name === "string" ? payload.name : null,
    },
    select: { id: true, email: true, name: true, role: true, isPro: true, proExpiresAt: true },
  });

  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    role: profile.role,
    isPro: profile.isPro && (!profile.proExpiresAt || profile.proExpiresAt > new Date()),
  };
}

export async function getOptionalUser(request: Request): Promise<AuthResult> {
  const authorization = request.headers.get("authorization");
  if (!authorization) return { user: null };
  const match = /^Bearer ([^\s]+)$/i.exec(authorization);
  if (!match) return { user: null, response: errorResponse("Invalid authorization header.", 401) };

  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  if (!baseUrl) throw new Error("NEON_AUTH_BASE_URL must be configured.");
  const issuer = new URL(baseUrl).origin;
  try {
    const { payload } = await jwtVerify(match[1], getJwks(), {
      algorithms: ["EdDSA"],
      issuer,
      audience: issuer,
    });
    const user = await getProfile(payload as NeonIdentity);
    if (!user) return { user: null, response: errorResponse("Auth token does not contain a valid user.", 401) };
    return { user };
  } catch (error) {
    if (error instanceof errors.JOSEError) {
      return { user: null, response: errorResponse("Your session is invalid or expired. Sign in again.", 401) };
    }
    throw error;
  }
}

export async function requireUser(request: Request) {
  const result = await getOptionalUser(request);
  if (result.response) return { response: result.response } as const;
  if (!result.user) return { response: errorResponse("Sign in is required.", 401) } as const;
  return { user: result.user } as const;
}

export async function requireAdmin(request: Request) {
  const result = await requireUser(request);
  if ("response" in result) return result;
  if (result.user.role !== "ADMIN") return { response: errorResponse("Admin access is required.", 403) } as const;
  return result;
}
