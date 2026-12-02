import { NextResponse } from "next/server";
import { deleteBlock, getBlockById, updateBlock } from "@/lib/repo";
import { guardAdmin } from "../../_guard";
import { InputError, parseBlockInput } from "../../_input";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const unauthorized = await guardAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const block = getBlockById(id);
  if (!block) return NextResponse.json({ error: "条目不存在" }, { status: 404 });
  return NextResponse.json({ block });
}

export async function PATCH(request: Request, context: RouteContext) {
  const unauthorized = await guardAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const current = getBlockById(id);
  if (!current) return NextResponse.json({ error: "条目不存在" }, { status: 404 });

  try {
    const body: unknown = await request.json().catch(() => null);
    const patch = parseBlockInput(body, { partial: true });
    const block = updateBlock(id, patch);
    if (!block) return NextResponse.json({ error: "条目不存在" }, { status: 404 });
    return NextResponse.json({ block });
  } catch (error) {
    if (error instanceof InputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "保存失败，请重试" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const unauthorized = await guardAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await context.params;
  const removed = deleteBlock(id);
  if (!removed) return NextResponse.json({ error: "条目不存在" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
