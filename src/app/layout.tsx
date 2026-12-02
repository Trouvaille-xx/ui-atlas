import type { Metadata } from "next";
import SiteShell from "@/components/site-shell";
import "./globals.css";
import "./motion.css";
import "./editorial.css";

export const metadata: Metadata = {
  title: {
    default: "UI Atlas — 交互组件图鉴",
    template: "%s · UI Atlas",
  },
  description:
    "把 UI/UX 的交互效果拆成一条条可复用的条目：现场就能玩，参数可以调，源码和提示词可以拿走。",
  keywords: ["UI", "UX", "interaction", "components", "vibecoding", "React", "图鉴"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
