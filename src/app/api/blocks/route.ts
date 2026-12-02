import { NextResponse } from "next/server";
import { listBlocks } from "@/lib/repo";

/**
 * 公开只读接口：给后续的 AI / 脚本 / 外部页面取条目用。
 * 只返回已发布的条目；后台管理走 /api/admin/*。
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const blocks = listBlocks({
    status: "published",
    structural: url.searchParams.get("structural") ?? undefined,
    interaction: url.searchParams.get("interaction") ?? undefined,
    q: url.searchParams.get("q") ?? undefined,
  });

  return NextResponse.json({
    total: blocks.length,
    blocks: blocks.map((block) => ({
      slug: block.slug,
      title: block.title,
      summary: block.summary,
      structural: block.structural,
      interactions: block.interactions,
      tags: block.tags,
      prompt: block.prompt,
      props: block.props,
      updatedAt: block.updatedAt,
      url: `/blocks/${block.slug}`,
    })),
  });
}
