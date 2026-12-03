"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./command-palette.module.css";

const COMMANDS = [
  { id: "undo", group: "编辑", label: "撤销上一步", keys: "⌘ Z" },
  { id: "redo", group: "编辑", label: "重做", keys: "⇧ ⌘ Z" },
  { id: "focus", group: "视图", label: "进入专注模式", keys: "F" },
  { id: "theme", group: "视图", label: "切换主题", keys: "T" },
  { id: "zoom", group: "视图", label: "放大画布", keys: "+" },
  { id: "export", group: "文件", label: "导出为 PDF", keys: "E" },
  { id: "new", group: "文件", label: "新建文档", keys: "N" },
  { id: "find", group: "文件", label: "查找内容", keys: "⌘ F" },
];
const GROUPS = ["编辑", "视图", "文件"];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function matches(label: string, query: string, fuzzy: number) {
  const needle = query.trim();
  if (!needle) return true;
  if (label.includes(needle)) return true;
  if (fuzzy < 50) return false;
  let cursor = 0;
  for (const char of needle) {
    const found = label.indexOf(char, cursor);
    if (found === -1) return false;
    cursor = found + 1;
  }
  return true;
}

export default function CommandPalette({ params }: DemoProps) {
  const itemCount = clamp(Math.round(Number(params.items ?? 6)), 4, 8);
  const fuzzy = clamp(Number(params.fuzzy ?? 55), 0, 100);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(true);
  const [active, setActive] = useState(0);
  const [executed, setExecuted] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const executedTimer = useRef(0);

  const pool = COMMANDS.slice(0, itemCount);
  // 组名也参与匹配：输入「视图」时，该组下的命令一并出现
  const filtered = pool.filter(
    (command) =>
      matches(command.label, query, fuzzy) || matches(command.group, query, fuzzy),
  );
  const groups = GROUPS.map((group) => ({
    group,
    items: filtered.filter((command) => command.group === group),
  })).filter((entry) => entry.items.length > 0);
  const flat = groups.flatMap((entry) => entry.items);
  const current = flat[clamp(active, 0, Math.max(0, flat.length - 1))] ?? null;

  useEffect(() => {
    setActive(0);
  }, [query, itemCount, fuzzy]);

  useEffect(() => {
    const node = optionRefs.current[active];
    if (node && listRef.current) node.scrollIntoView({ block: "nearest" });
  }, [active, query]);

  useEffect(() => () => window.clearTimeout(executedTimer.current), []);

  function execute(label: string) {
    setExecuted(label);
    window.clearTimeout(executedTimer.current);
    executedTimer.current = window.setTimeout(() => setExecuted(null), 1800);
    setQuery("");
    setActive(0);
    setOpen(true);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((value) => (flat.length ? (value + 1) % flat.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((value) => (flat.length ? (value - 1 + flat.length) % flat.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (current) execute(current.label);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      setQuery("");
    }
  }

  return (
    <div className={styles.root} data-open={open}>
      <div className={styles.bar}>
        <input
          ref={inputRef}
          className={styles.input}
          role="combobox"
          aria-label="搜索命令"
          aria-expanded={open}
          aria-controls={`${uid}-list`}
          aria-activedescendant={open && current ? `${uid}-opt-${current.id}` : undefined}
          aria-autocomplete="list"
          placeholder="搜索命令…"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className={styles.keys}
          aria-label="打开命令面板"
          onClick={() => {
            setOpen(true);
            inputRef.current?.focus();
          }}
        >
          ⌘ K
        </button>
      </div>

      {open ? (
        <div className={styles.panel}>
          {flat.length ? (
            <div ref={listRef} id={`${uid}-list`} role="listbox" aria-label="命令" className={styles.list}>
              {groups.map((entry) => (
                <div key={entry.group} role="group" aria-label={entry.group} className={styles.group}>
                  <div className={styles.groupTitle} aria-hidden="true">
                    {entry.group}
                  </div>
                  {entry.items.map((command) => {
                    const index = flat.indexOf(command);
                    return (
                      <div
                        key={command.id}
                        id={`${uid}-opt-${command.id}`}
                        role="option"
                        aria-selected={index === active}
                        className={styles.option}
                        data-active={index === active}
                        ref={(node) => {
                          optionRefs.current[index] = node;
                        }}
                        onClick={() => execute(command.label)}
                      >
                        <span className={styles.label}>{command.label}</span>
                        <span className={styles.hint}>{command.keys}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.empty} role="status">
              没有匹配的命令
            </div>
          )}
          <div className={styles.foot} aria-live="polite">
            {executed ? `已执行 · ${executed}` : "—"}
          </div>
        </div>
      ) : null}
    </div>
  );
}
