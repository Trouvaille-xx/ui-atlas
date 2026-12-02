"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Check } from "@/components/icons";

export interface AxisOption {
  slug: string;
  label: string;
  count: number;
}

type Axis = "structural" | "interaction";

const AXIS_META: Record<Axis, { label: string; none: string; param: string; allHref: string; allLabel: string }> = {
  structural: {
    label: "结构组件",
    none: "全部结构",
    param: "structural",
    allHref: "/components",
    allLabel: "查看全部结构分类",
  },
  interaction: {
    label: "交互方式",
    none: "全部交互",
    param: "interaction",
    allHref: "/interactions",
    allLabel: "查看全部交互方式",
  },
};

export default function BrowseFilters({
  structuralOptions,
  interactionOptions,
}: {
  structuralOptions: AxisOption[];
  interactionOptions: AxisOption[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState<Axis | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const options: Record<Axis, AxisOption[]> = {
    structural: structuralOptions,
    interaction: interactionOptions,
  };

  const current = (axis: Axis) => searchParams.get(AXIS_META[axis].param) ?? "";
  const dirty = Boolean(current("structural") || current("interaction"));
  const [pendingScroll, setPendingScroll] = useState(false);
  const queryKey = searchParams.toString();

  // 选完筛选项后，把结果区滚进视野；等 URL 与结果都更新完再滚，避免被路由的默认滚动打断
  useEffect(() => {
    if (!pendingScroll) return;
    const timer = window.setTimeout(() => {
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      setPendingScroll(false);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [pendingScroll, queryKey]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function navigate(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    const query = params.toString();
    setPendingScroll(true);
    // scroll: false：不要路由默认的那种「回顶部」，滚动交给上面的 effect
    router.push(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
    setOpen(null);
  }

  function renderAxis(axis: Axis) {
    const meta = AXIS_META[axis];
    const selected = current(axis);
    const selectedLabel = options[axis].find((option) => option.slug === selected)?.label;
    const expanded = open === axis;

    return (
      <div className="filter-select" key={axis}>
        <button
          type="button"
          className="filter-btn"
          data-active={selected ? "true" : "false"}
          aria-expanded={expanded}
          aria-haspopup="listbox"
          onClick={() => setOpen(expanded ? null : axis)}
        >
          <span className="filter-btn__main">
            <span className="filter-btn__axis">{meta.label}</span>
            <span className="filter-btn__value">{selectedLabel ?? meta.none}</span>
          </span>
          <ChevronDown size={14} className="filter-btn__caret" />
        </button>

        {expanded ? (
          <div className="filter-pop" role="listbox" aria-label={meta.label}>
            <button
              type="button"
              role="option"
              aria-selected={!selected}
              className="filter-option"
              data-selected={!selected ? "true" : "false"}
              onClick={() => navigate({ [meta.param]: null })}
            >
              <span>{meta.none}</span>
              {!selected ? <Check size={14} /> : null}
            </button>
            <div className="filter-pop__rule" />
            {options[axis].map((option) => (
              <button
                key={option.slug}
                type="button"
                role="option"
                aria-selected={selected === option.slug}
                className="filter-option"
                data-selected={selected === option.slug ? "true" : "false"}
                onClick={() => navigate({ [meta.param]: option.slug })}
              >
                <span>{option.label}</span>
                <span className="filter-option__count">{option.count}</span>
              </button>
            ))}
            <div className="filter-pop__rule" />
            <a className="filter-pop__more" href={meta.allHref}>
              {meta.allLabel}
            </a>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="filter-wrap" ref={rootRef}>
      <div className="filter-bar">
        {renderAxis("structural")}
        {renderAxis("interaction")}
      </div>

      {dirty ? (
        <div className="filter-bar__foot">
          <button
            type="button"
            className="filter-clear"
            onClick={() => navigate({ structural: null, interaction: null })}
          >
            清空筛选
          </button>
        </div>
      ) : null}
    </div>
  );
}
