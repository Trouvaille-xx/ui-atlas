"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SiteSearch from "./site-search";
import { useSiteShell } from "./site-shell";

const LINKS = [
  { href: "/", label: "图鉴" },
  { href: "/browse", label: "浏览" },
  { href: "/interactions", label: "交互" },
  { href: "/components", label: "结构" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const { openPanel } = useSiteShell();

  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <Link href="/" className="brand" aria-label="UI Atlas 首页">
          <span className="brand__mark">
            <span className="brand__dot" aria-hidden="true" />
            UI Atlas
          </span>
        </Link>

        <nav className="nav" aria-label="主导航">
          {LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className="nav__link"
                data-active={active ? "true" : "false"}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
          <button type="button" className="nav__link" onClick={() => openPanel("about")}>
            关于
          </button>
        </nav>

        <div className="site-header__end">
          <SiteSearch />
          <Link href="/admin" className="nav__admin">
            后台
          </Link>
        </div>
      </div>
    </header>
  );
}
