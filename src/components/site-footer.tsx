"use client";

import Link from "next/link";
import { useSiteShell } from "./site-shell";

export default function SiteFooter() {
  const { openPanel } = useSiteShell();

  return (
    <footer className="site-footer">
      <div className="shell site-footer__inner">
        <p>UI Atlas · MIT</p>
        <div className="site-footer__links">
          <Link href="/browse">全部条目</Link>
          <Link href="/interactions">按交互方式</Link>
          <Link href="/components">按结构组件</Link>
          <button type="button" onClick={() => openPanel("about")}>
            关于
          </button>
          <Link href="/admin">后台</Link>
        </div>
      </div>
    </footer>
  );
}
