import { NextResponse } from "next/server";
import { SESSION_COOKIE, createSessionToken, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    if (typeof body?.password === "string") password = body.password;
  } catch {
    password = "";
  }

  if (!verifyPassword(password)) {
    return NextResponse.json({ error: "口令不正确" }, { status: 401 });
  }

  // 只有真的走 https（含反代转发）才加 Secure，否则本地 http 预览会拿不到 cookie。
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const isHttps = new URL(request.url).protocol === "https:" || forwardedProto === "https";

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: SESSION_COOKIE,
    value: createSessionToken(),
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
