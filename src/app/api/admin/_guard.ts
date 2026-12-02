import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/components/admin/session";

/** 返回 401 响应表示未登录；返回 null 表示已登录可以继续。 */
export async function guardAdmin(): Promise<NextResponse | null> {
  if (await isAdminAuthenticated()) return null;
  return NextResponse.json({ error: "未登录" }, { status: 401 });
}
