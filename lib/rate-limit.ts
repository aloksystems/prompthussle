import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

let limiter: Ratelimit | undefined;

export async function consumeAnonymousCopyLimit(ip: string) {
  if (!process.env.UPSTASH_REDIS_URL || !process.env.UPSTASH_REDIS_TOKEN) {
    if (process.env.NODE_ENV === "production") return { allowed: false, configured: false };
    return { allowed: true, configured: false };
  }
  limiter ??= new Ratelimit({
    redis: new Redis({ url: process.env.UPSTASH_REDIS_URL, token: process.env.UPSTASH_REDIS_TOKEN }),
    limiter: Ratelimit.slidingWindow(60, "1 h"),
    prefix: "prompthussle:copy",
  });
  const result = await limiter.limit(ip);
  return { allowed: result.success, configured: true };
}
