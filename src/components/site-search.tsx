"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Search } from "./icons";

/**
 * 顶栏搜索：桌面是一个紧凑输入框，窄屏收成图标，点开后浮出一行输入。
 * 提交到 /browse?q=…，不依赖 useSearchParams，避免把静态页拖成动态渲染。
 */
export default function SiteSearch() {
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q") ?? "";
    if (inputRef.current) inputRef.current.value = q;
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="site-search" data-open={open ? "true" : "false"}>
      <form className="site-search__form" action="/browse" method="get" role="search">
        <span className="site-search__icon" aria-hidden="true">
          <Search size={15} />
        </span>
        <input
          ref={inputRef}
          className="site-search__input"
          type="search"
          name="q"
          placeholder="搜索组件"
          aria-label="搜索条目"
        />
      </form>
      <button
        type="button"
        className="site-search__toggle"
        aria-label={open ? "收起搜索" : "打开搜索"}
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value);
          requestAnimationFrame(() => inputRef.current?.focus());
        }}
      >
        <Search size={18} />
      </button>
    </div>
  );
}
