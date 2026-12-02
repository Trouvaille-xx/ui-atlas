import { redirect } from "next/navigation";

/** 关于内容统一由顶栏弹窗承载，旧链接自动回到首页并打开弹窗。 */
export default function AboutPage() {
  redirect("/?about=1");
}
