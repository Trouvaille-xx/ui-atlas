import { NextResponse } from "next/server";
import { createBlock, listBlocks } from "@/lib/repo";
import type { BlockInput, BlockStatus } from "@/lib/types";
import { guardAdmin } from "../_guard";
import { InputError, parseBlockInput } from "../_input";

export async function GET(request: Request) {
  const unauthorized = await guardAdmin();
  if (unauthorized) return unauthorized;

  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status");
  const status: BlockStatus | "all" =
    statusParam === "published" || statusParam === "draft" ? statusParam : "all";

  const limitRaw = Number(url.searchParams.get("limit"));
  const offsetRaw = Number(url.searchParams.get("offset"));

  const blocks = listBlocks({
    status,
    q: url.searchParams.get("q") || undefined,
    structural: url.searchParams.get("structural") || undefined,
    interaction: url.searchParams.get("interaction") || undefined,
    limit: Number.isFinite(limitRaw) && limitRaw > 0 ? limitRaw : undefined,
    offset: Number.isFinite(offsetRaw) && offsetRaw > 0 ? offsetRaw : undefined,
  });

  return NextResponse.json({ total: blocks.length, blocks });
}

export async function POST(request: Request) {
  const unauthorized = await guardAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body: unknown = await request.json().catch(() => null);
    const input = parseBlockInput(body, { partial: false });
    const block = createBlock(input as BlockInput);
    return NextResponse.json({ block }, { status: 201 });
  } catch (error) {
    if (error instanceof InputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "保存失败，请重试" }, { status: 500 });
  }
}
