import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "ph_admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not set.");
  return secret;
}

function hmac(data: string) {
  return crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
}

function encode(payload: object) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${hmac(body)}`;
}

function decode(token: string): { exp: number } | null {
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = Buffer.from(hmac(body));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { exp: number };
  } catch {
    return null;
  }
}

export function createAdminSession() {
  return encode({ exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS });
}

export function validAdminPassword(password: string) {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured || !password) return false;
  const expected = Buffer.from(configured);
  const actual = Buffer.from(password);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

export function verifyAdminSession(token: string) {
  const payload = decode(token);
  if (!payload) return false;
  return payload.exp > Math.floor(Date.now() / 1000);
}

export async function getAdminSession() {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  return Boolean(token && verifyAdminSession(token));
}
