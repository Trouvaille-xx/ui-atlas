"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Block, ControlDef } from "@/lib/types";
import { DEMO_REGISTRY } from "@/blocks/registry";
import { ArrowLeft, Check, Copy } from "@/components/icons";

type ViewerBlock = Pick<
  Block,
  | "title"
  | "summary"
  | "structural"
  | "interactions"
  | "tags"
  | "demoKind"
  | "demoKey"
  | "htmlDemo"
  | "controls"
  | "prompt"
  | "license"
>;

function defaults(controls: ControlDef[]): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  for (const control of controls) params[control.key] = control.defaultValue;
  return params;
}

export default function Viewer({
  block,
  source,
  updated,
  structuralLabel,
  interactionLabels,
}: {
  block: ViewerBlock;
  source: string | null;
  updated: string;
  structuralLabel: string;
  interactionLabels: string[];
}) {
  const initial = useMemo(() => defaults(block.controls), [block.controls]);
  const [view, setView] = useState<"preview" | "prompt" | "code">("preview");
  const [params, setParams] = useState(initial);
  const [copied, setCopied] = useState<"prompt" | "code" | null>(null);

  const Demo = block.demoKind === "react" && block.demoKey ? DEMO_REGISTRY[block.demoKey] : null;

  async function copy(kind: "prompt" | "code", text: string | null) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  }

  function set(key: string, value: string | number) {
    setParams((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="viewer">
      <div className="viewer__panel">
        <div className="viewer__stage">
          <div className="viewer__corner">
            <Link href="/browse" className="viewer__tool" aria-label="返回全部条目">
              <ArrowLeft size={18} />
            </Link>
            <div className="viewer__seg" role="tablist" aria-label="查看方式">
              {([
                ["preview", "预览"],
                ["prompt", "提示词"],
                ["code", "代码"],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={view === id}
                  data-active={view === id}
                  onClick={() => setView(id)}
                >
                  {label}
                </button>
              ))}
              <span
                className="viewer__seg-indicator"
                aria-hidden="true"
                data-index={view === "preview" ? 0 : view === "prompt" ? 1 : 2}
              />
            </div>
          </div>

          {view === "code" ? (
            <pre className="viewer__code">{source ?? "这个条目还没有可展示的源码。"}</pre>
          ) : view === "prompt" ? (
            <div className="viewer__prompt">
              <pre className="viewer__prompt-text">{block.prompt || "这个条目还没有写提示词。"}</pre>
            </div>
          ) : block.demoKind === "html" ? (
            block.htmlDemo ? (
              <iframe title={`${block.title} 演示`} srcDoc={block.htmlDemo} sandbox="allow-scripts" />
            ) : (
              <p className="mono">没有可预览的内容</p>
            )
          ) : Demo ? (
            <Demo params={params} />
          ) : (
            <p className="mono">Demo 尚未接入</p>
          )}

          <div className="viewer__tools">
            <button
              type="button"
              className="viewer__tool"
              aria-label={copied === "prompt" ? "提示词已复制" : "复制提示词"}
              title="复制提示词"
              onClick={() => copy("prompt", block.prompt)}
            >
              {copied === "prompt" ? <Check size={18} /> : <Copy size={18} />}
            </button>
            {source ? (
              <button
                type="button"
                className="viewer__tool"
                aria-label={copied === "code" ? "源码已复制" : "复制源码"}
                title="复制源码"
                onClick={() => copy("code", source)}
              >
                {copied === "code" ? <Check size={18} /> : <Copy size={18} />}
              </button>
            ) : null}
          </div>
        </div>

        <aside className="viewer__side">
          <header className="stack" style={{ gap: "0.45rem" }}>
            <h1 className="viewer__title">{block.title}</h1>
            <p className="viewer__say">{block.summary}</p>
          </header>

          <div className="viewer__tags">
            <span className="tag tag--accent">{structuralLabel}</span>
            {interactionLabels.map((label) => (
              <span className="tag" key={label}>
                {label}
              </span>
            ))}
          </div>

          <p className="viewer__meta mono">
            {block.license} · 更新 {updated}
          </p>

          {block.controls.length > 0 ? (
            <div className="viewer__ctls">
              {block.controls.map((control) => {
                const value = params[control.key];
                if (control.type === "range") {
                  return (
                    <div className="vctl" key={control.key}>
                      <div className="vctl__head">
                        <label className="vctl__label" htmlFor={`v-${control.key}`}>
                          {control.label}
                        </label>
                        <span className="vctl__value">{String(value)}</span>
                      </div>
                      <input
                        id={`v-${control.key}`}
                        type="range"
                        min={control.min ?? 0}
                        max={control.max ?? 100}
                        step={control.step ?? 1}
                        value={Number(value)}
                        onChange={(event) => set(control.key, Number(event.target.value))}
                      />
                    </div>
                  );
                }
                return (
                  <div className="vctl" key={control.key}>
                    <div className="vctl__head">
                      <label className="vctl__label" htmlFor={`v-${control.key}`}>
                        {control.label}
                      </label>
                    </div>
                    <select
                      id={`v-${control.key}`}
                      className="select-input"
                      value={String(value)}
                      onChange={(event) => set(control.key, event.target.value)}
                    >
                      {(control.options ?? []).map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          ) : null}

          <div className="viewer__foot">
            <button
              type="button"
              className={`btn btn--primary btn--sm${copied === "prompt" ? " is-copied" : ""}`}
              onClick={() => copy("prompt", block.prompt)}
            >
              {copied === "prompt" ? <Check size={16} /> : <Copy size={16} />}
              {copied === "prompt" ? "已复制" : "复制提示词"}
            </button>
            {source ? (
              <button
                type="button"
                className={`btn btn--sm${copied === "code" ? " is-copied" : ""}`}
                onClick={() => copy("code", source)}
              >
                {copied === "code" ? <Check size={16} /> : <Copy size={16} />}
                {copied === "code" ? "已复制" : "复制源码"}
              </button>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
