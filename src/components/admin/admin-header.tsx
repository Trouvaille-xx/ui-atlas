"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "./icons";
import styles from "./admin.module.css";

const LINKS = [
  { href: "/admin", label: "条目" },
  { href: "/admin/blocks/new", label: "新建" },
];

export default function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <Link href="/admin" className="brand" aria-label="UI Atlas 后台">
          <span className="brand__mark">
            <span className="brand__dot" aria-hidden="true" />
            UI Atlas
          </span>
          <span className="brand__zh">后台</span>
        </Link>

        <nav className="nav" aria-label="后台导航">
          {LINKS.map((link) => {
            const active = pathname === link.href;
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
          <Link href="/" className="nav__link nav__admin">
            查看站点
          </Link>
          <button
            type="button"
            className={`nav__link ${styles.navButton}`}
            onClick={signOut}
            disabled={signingOut}
          >
            <LogOut size={16} />
            {signingOut ? "退出中" : "退出"}
          </button>
        </nav>
      </div>
    </header>
  );
}
