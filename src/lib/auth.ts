import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * 单管理员登录：口令换取一个签名 cookie。
 * 自用阶段够用；要多人协作再换真实账号体系。
 */

export const SESSION_COOKIE = "atlas_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "atlas-admin";
}

function secret(): string {
  return process.env.ADMIN_SECRET || `atlas::${adminPassword()}::session`;
}

function sign(data: string): string {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

export function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: "admin", exp: Date.now() + SESSION_TTL_MS }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      sub?: string;
      exp?: number;
    };
    return parsed.sub === "admin" && typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function verifyPassword(input: string): boolean {
  const expected = adminPassword();
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
