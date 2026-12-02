import { NextResponse } from "next/server";
import { getStats } from "@/lib/repo";
import { guardAdmin } from "../_guard";

export async function GET() {
  const unauthorized = await guardAdmin();
  if (unauthorized) return unauthorized;

  return NextResponse.json(getStats());
}
