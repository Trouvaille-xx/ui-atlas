"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { INTERACTIONS, STRUCTURALS } from "@/lib/taxonomy";
import { X } from "@/components/icons";

export type ShellPanel = "about" | null;

type ShellValue = { openPanel: (panel: ShellPanel) => void };

const SiteShellContext = createContext<ShellValue>({ openPanel: () => {} });

export function useSiteShell() {
  return useContext(SiteShellContext);
}

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const [panel, setPanel] = useState<ShellPanel>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("about") === "1") {
      setPanel("about");
    }
  }, []);

  return (
    <SiteShellContext.Provider value={{ openPanel: setPanel }}>
      {children}

      {panel === "about" ? (
        <div className="overlay" role="presentation" onMouseDown={() => setPanel(null)}>
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="sheet__head">
              <div>
                <p className="eyebrow">about · UI Atlas</p>
                <h2 className="sheet__title" id="about-title">
                  关于这座图鉴
                </h2>
              </div>
              <button
                type="button"
                className="viewer__tool"
                aria-label="关闭"
                onClick={() => setPanel(null)}
              >
                <X size={18} />
              </button>
            </header>

            <AboutSheet />
          </div>
        </div>
      ) : null}
    </SiteShellContext.Provider>
  );
}

/** 关于弹窗：三组并列信息用 Tab 切分，不堆成长文。 */
function AboutSheet() {
  const [tab, setTab] = useState<"why" | "axis" | "inside">("why");
  const tabs = [
    { id: "why" as const, label: "为什么做" },
    { id: "axis" as const, label: "两条分类轴" },
    { id: "inside" as const, label: "一条条目" },
  ];

  return (
    <div className="sheet__body">
      <div className="sheet__tabs" role="tablist" aria-label="关于内容">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className="sheet__tab"
            data-active={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "why" ? (
        <div className="sheet__pane" role="tabpanel">
          <p className="sheet__lead">
            按下之后芯片膨胀，拖到一半被接管，长按一秒多才落定。这些手感散落在各处，要用时总也找不回来。
          </p>
          <p>
            于是按「一条效果 = 一条条目」收集：现场能玩，参数能调，源码就是跑起来的那份，再配一段能直接交给 AI 的提示词。
          </p>
          <div className="sheet__facts">
            <span className="mono">MIT</span>
            <span className="mono">自用优先</span>
            <span className="mono">免费开放</span>
          </div>
        </div>
      ) : null}

      {tab === "axis" ? (
        <div className="sheet__pane" role="tabpanel">
          <div className="axis-card">
            <p className="axis-card__key mono">what · 结构组件</p>
            <p className="axis-card__title">它是什么</p>
            <p className="axis-card__tags">
              {STRUCTURALS.slice(0, 8).map((item) => (
                <span className="tag" key={item.slug}>
                  {item.label}
                </span>
              ))}
            </p>
            <Link href="/components" className="axis-card__link">
              按结构浏览
            </Link>
          </div>
          <div className="axis-card">
            <p className="axis-card__key mono">how · 交互方式</p>
            <p className="axis-card__title">它怎么动</p>
            <p className="axis-card__tags">
              {INTERACTIONS.slice(0, 8).map((item) => (
                <span className="tag" key={item.slug}>
                  {item.label}
                </span>
              ))}
            </p>
            <Link href="/interactions" className="axis-card__link">
              按交互浏览
            </Link>
          </div>
        </div>
      ) : null}

      {tab === "inside" ? (
        <div className="sheet__pane" role="tabpanel">
          <div className="inside-list">
            {[
              ["可玩的演示", "直接上手，参数实时可调"],
              ["提示词", "只描述样子与手感"],
              ["源码", "与页面上运行的是同一份"],
              ["定位", "一个结构分类，多个交互方式"],
            ].map(([title, text], index) => (
              <div className="inside-list__row" key={title}>
                <span className="inside-list__index mono">0{index + 1}</span>
                <span className="inside-list__title">{title}</span>
                <span className="inside-list__text">{text}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
