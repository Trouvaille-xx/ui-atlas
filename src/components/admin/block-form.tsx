"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, KeyboardEvent, ReactNode } from "react";
import { listDemoEntries } from "@/blocks/manifest";
import { INTERACTIONS, STRUCTURALS } from "@/lib/taxonomy";
import type {
  Block,
  BlockInput,
  BlockStatus,
  ControlDef,
  DemoKind,
} from "@/lib/types";
import { parseList } from "@/lib/utils";
import ControlsEditor from "./controls-editor";
import PropsEditor from "./props-editor";
import type { EditableControlRow, EditablePropRow } from "./row-types";
import styles from "./admin.module.css";

type TabId = "basic" | "demo" | "params" | "prompt";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "basic", label: "基本信息" },
  { id: "demo", label: "演示" },
  { id: "params", label: "参数" },
  { id: "prompt", label: "提示词与源码" },
];

type FieldKey = "title" | "structural" | "demoKey" | "htmlDemo";

const FIELD_IDS: Record<FieldKey, string> = {
  title: "block-title",
  structural: "block-structural",
  demoKey: "block-demo-key",
  htmlDemo: "block-html-demo",
};

const FIELD_TABS: Record<FieldKey, TabId> = {
  title: "basic",
  structural: "basic",
  demoKey: "demo",
  htmlDemo: "demo",
};

type FieldErrors = Partial<Record<FieldKey, string>>;

type FormValues = {
  title: string;
  slug: string;
  summary: string;
  description: string;
  usage: string;
  structural: string;
  interactions: string[];
  tags: string;
  demoKind: DemoKind;
  demoKey: string;
  htmlDemo: string;
  props: EditablePropRow[];
  controls: EditableControlRow[];
  prompt: string;
  sourceCode: string;
  license: string;
  status: BlockStatus;
  featured: boolean;
  sortOrder: string;
};

function toFormValues(block: Block | null): FormValues {
  if (!block) {
    return {
      title: "",
      slug: "",
      summary: "",
      description: "",
      usage: "",
      structural: "",
      interactions: [],
      tags: "",
      demoKind: "react",
      demoKey: "",
      htmlDemo: "",
      props: [],
      controls: [],
      prompt: "",
      sourceCode: "",
      license: "MIT",
      status: "draft",
      featured: false,
      sortOrder: "0",
    };
  }

  return {
    title: block.title,
    slug: block.slug,
    summary: block.summary,
    description: block.description,
    usage: block.usage,
    structural: block.structural,
    interactions: [...block.interactions],
    tags: block.tags.join(", "),
    demoKind: block.demoKind,
    demoKey: block.demoKey ?? "",
    htmlDemo: block.htmlDemo ?? "",
    props: block.props.map((item, index) => ({
      rowId: `prop-${index}`,
      name: item.name,
      type: item.type,
      defaultValue: item.defaultValue,
      description: item.description,
    })),
    controls: block.controls.map((item, index) => ({
      rowId: `control-${index}`,
      key: item.key,
      label: item.label,
      type: item.type,
      min: item.min != null ? String(item.min) : "",
      max: item.max != null ? String(item.max) : "",
      step: item.step != null ? String(item.step) : "",
      options: (item.options ?? []).join(", "),
      defaultValue: String(item.defaultValue),
      hint: item.hint ?? "",
    })),
    prompt: block.prompt,
    sourceCode: block.sourceCode ?? "",
    license: block.license,
    status: block.status,
    featured: block.featured,
    sortOrder: String(block.sortOrder),
  };
}

function tabSignature(values: FormValues, tab: TabId): string {
  switch (tab) {
    case "basic":
      return JSON.stringify({
        title: values.title,
        slug: values.slug,
        summary: values.summary,
        description: values.description,
        usage: values.usage,
        structural: values.structural,
        interactions: values.interactions,
        tags: values.tags,
        license: values.license,
        sortOrder: values.sortOrder,
        featured: values.featured,
        status: values.status,
      });
    case "demo":
      return JSON.stringify({
        demoKind: values.demoKind,
        demoKey: values.demoKey,
        htmlDemo: values.htmlDemo,
      });
    case "params":
      return JSON.stringify({ props: values.props, controls: values.controls });
    case "prompt":
      return JSON.stringify({ prompt: values.prompt, sourceCode: values.sourceCode });
  }
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.title.trim()) errors.title = "请填写标题";
  if (!values.structural) errors.structural = "请选择结构组件分类";
  if (values.demoKind === "react" && !values.demoKey) errors.demoKey = "请选择要演示的组件";
  if (values.demoKind === "html" && !values.htmlDemo.trim()) {
    errors.htmlDemo = "请填写 HTML 演示内容";
  }
  return errors;
}

const SERVER_FIELD_ERROR: Record<string, FieldKey> = {
  标题不能为空: "title",
  请选择结构组件分类: "structural",
};

function numberOrUndefined(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

function toControl(row: EditableControlRow): ControlDef {
  const control: ControlDef = {
    key: row.key.trim(),
    label: row.label.trim() || row.key.trim(),
    type: row.type,
    defaultValue:
      row.type === "range" ? (numberOrUndefined(row.defaultValue) ?? 0) : row.defaultValue.trim(),
  };

  const hint = row.hint.trim();
  if (hint) control.hint = hint;

  if (row.type === "range") {
    const min = numberOrUndefined(row.min);
    const max = numberOrUndefined(row.max);
    const step = numberOrUndefined(row.step);
    if (min !== undefined) control.min = min;
    if (max !== undefined) control.max = max;
    if (step !== undefined) control.step = step;
  } else {
    control.options = parseList(row.options);
  }

  return control;
}

function toPayload(values: FormValues): BlockInput {
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    summary: values.summary.trim(),
    description: values.description.trim(),
    usage: values.usage.trim(),
    structural: values.structural,
    interactions: values.interactions,
    tags: parseList(values.tags),
    demoKind: values.demoKind,
    demoKey: values.demoKind === "react" ? values.demoKey || null : null,
    htmlDemo: values.demoKind === "html" ? values.htmlDemo : null,
    props: values.props
      .filter((row) => row.name.trim())
      .map((row) => ({
        name: row.name.trim(),
        type: row.type.trim() || "string",
        defaultValue: row.defaultValue,
        description: row.description.trim(),
      })),
    controls: values.controls.filter((row) => row.key.trim()).map(toControl),
    prompt: values.prompt,
    sourceCode: values.sourceCode.trim() ? values.sourceCode : null,
    license: values.license.trim() || "MIT",
    status: values.status,
    featured: values.featured,
    sortOrder: numberOrUndefined(values.sortOrder) ?? 0,
  };
}

function inputClass(base: string, invalid: boolean, extra?: string): string {
  return [base, invalid ? styles.inputError : "", extra].filter(Boolean).join(" ");
}

function Field({
  label,
  htmlFor,
  hint,
  required,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  const text = (
    <>
      {label}
      {required ? <em>*</em> : null}
    </>
  );

  return (
    <div className="field">
      {htmlFor ? (
        <label className="field__label" htmlFor={htmlFor}>
          {text}
        </label>
      ) : (
        <span className="field__label">{text}</span>
      )}
      {children}
      {error ? (
        <p className={styles.fieldError} role="alert">
          {error}
        </p>
      ) : null}
      {hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}

type BlockFormProps = {
  mode: "create" | "edit";
  block?: Block | null;
  blockId?: string;
  justSaved?: boolean;
};

export default function BlockForm({ mode, block = null, blockId, justSaved = false }: BlockFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(() => toFormValues(block));
  const [baseline, setBaseline] = useState<string>(() => JSON.stringify(toFormValues(block)));
  const [activeTab, setActiveTab] = useState<TabId>("basic");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(justSaved ? "已保存" : null);
  const [saving, setSaving] = useState(false);
  const [focusKey, setFocusKey] = useState<FieldKey | null>(null);

  const demoEntries = listDemoEntries();
  const selectedDemo = demoEntries.find((entry) => entry.key === values.demoKey) ?? null;

  const dirtyTabs = useMemo(() => {
    const base = JSON.parse(baseline) as FormValues;
    const result = {} as Record<TabId, boolean>;
    for (const tab of TABS) {
      result[tab.id] = tabSignature(values, tab.id) !== tabSignature(base, tab.id);
    }
    return result;
  }, [values, baseline]);

  useEffect(() => {
    if (!focusKey) return;
    const element = document.getElementById(FIELD_IDS[focusKey]);
    if (!element) return;
    element.focus();
    setFocusKey(null);
  }, [focusKey, activeTab]);

  function setField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    if (key === "title" || key === "structural" || key === "demoKey" || key === "htmlDemo") {
      const field = key as FieldKey;
      setErrors((current) => {
        if (!current[field]) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  }

  function setDemoKind(kind: DemoKind) {
    setValues((current) => ({ ...current, demoKind: kind }));
    setErrors((current) => {
      if (!current.demoKey && !current.htmlDemo) return current;
      const next = { ...current };
      delete next.demoKey;
      delete next.htmlDemo;
      return next;
    });
  }

  function toggleInteraction(slug: string) {
    setValues((current) => ({
      ...current,
      interactions: current.interactions.includes(slug)
        ? current.interactions.filter((item) => item !== slug)
        : [...current.interactions, slug],
    }));
  }

  function switchTab(tab: TabId) {
    setActiveTab(tab);
    setFocusKey(null);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const index = TABS.findIndex((tab) => tab.id === activeTab);
    const nextIndex =
      (index + (event.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    const next = TABS[nextIndex];
    setActiveTab(next.id);
    document.getElementById(`block-tab-${next.id}`)?.focus();
  }

  function focusField(key: FieldKey) {
    setActiveTab(FIELD_TABS[key]);
    setFocusKey(key);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSuccess(null);
    setBannerError(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstKey = (Object.keys(nextErrors) as FieldKey[]).find((key) => nextErrors[key]);
    if (firstKey) {
      focusField(firstKey);
      return;
    }

    setSaving(true);
    try {
      const endpoint =
        mode === "create" ? "/api/admin/blocks" : `/api/admin/blocks/${blockId ?? ""}`;
      const response = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(toPayload(values)),
      });
      const data = (await response.json().catch(() => null)) as
        | { block?: Block; error?: string }
        | null;

      if (!response.ok) {
        const message = data?.error ?? "保存失败，请重试";
        const fieldKey = SERVER_FIELD_ERROR[message];
        if (fieldKey) {
          setErrors({ [fieldKey]: message });
          focusField(fieldKey);
        } else {
          setBannerError(message);
        }
        return;
      }

      if (mode === "create") {
        if (data?.block) {
          router.push(`/admin/blocks/${data.block.id}?saved=1`);
          router.refresh();
        }
        return;
      }

      setBaseline(JSON.stringify(values));
      setSuccess("已保存");
      router.refresh();
    } catch {
      setBannerError("网络错误，请重试");
    } finally {
      setSaving(false);
    }
  }

  const titleError = errors.title;
  const structuralError = errors.structural;
  const demoKeyError = errors.demoKey;
  const htmlDemoError = errors.htmlDemo;

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <div className="tabs">
        <div
          className="tabs__list"
          role="tablist"
          aria-label="条目录入分组"
          onKeyDown={handleTabKeyDown}
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`block-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`block-panel-${tab.id}`}
                className={`tab ${styles.formTab}`}
                onClick={() => switchTab(tab.id)}
              >
                {tab.label}
                {dirtyTabs[tab.id] ? (
                  <span className={styles.tabDot} aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>

        <div
          className="tab-panel"
          role="tabpanel"
          id="block-panel-basic"
          aria-labelledby="block-tab-basic"
          hidden={activeTab !== "basic"}
        >
          <div className="form-section">
            <div className="field-row field-row--2">
              <Field label="标题" htmlFor="block-title" required error={titleError}>
                <input
                  id="block-title"
                  className={inputClass("input", Boolean(titleError))}
                  value={values.title}
                  aria-invalid={Boolean(titleError)}
                  onChange={(event) => setField("title", event.target.value)}
                  required
                />
              </Field>
              <Field label="slug" htmlFor="block-slug">
                <input
                  id="block-slug"
                  className="input"
                  value={values.slug}
                  onChange={(event) => setField("slug", event.target.value)}
                  placeholder="留空由标题生成"
                  spellCheck={false}
                />
              </Field>
            </div>

            <Field label="一句话说明" htmlFor="block-summary">
              <input
                id="block-summary"
                className="input"
                value={values.summary}
                onChange={(event) => setField("summary", event.target.value)}
              />
            </Field>

            <div className="field-row field-row--2">
              <Field label="结构组件" htmlFor="block-structural" required error={structuralError}>
                <select
                  id="block-structural"
                  className={inputClass("select-input", Boolean(structuralError))}
                  value={values.structural}
                  aria-invalid={Boolean(structuralError)}
                  onChange={(event) => setField("structural", event.target.value)}
                >
                  <option value="">选择结构组件</option>
                  {STRUCTURALS.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="状态" htmlFor="block-status">
                <select
                  id="block-status"
                  className="select-input"
                  value={values.status}
                  onChange={(event) => setField("status", event.target.value as BlockStatus)}
                >
                  <option value="draft">草稿</option>
                  <option value="published">已发布</option>
                </select>
              </Field>
            </div>

            <div className="field">
              <span className="field__label">交互方式</span>
              <div className="check-grid">
                {INTERACTIONS.map((item) => {
                  const checked = values.interactions.includes(item.slug);
                  return (
                    <label
                      key={item.slug}
                      className="check-pill"
                      data-checked={checked ? "true" : "false"}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleInteraction(item.slug)}
                      />
                      {item.label}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="field-row field-row--3">
              <Field label="标签" htmlFor="block-tags" hint="用逗号分隔">
                <input
                  id="block-tags"
                  className="input"
                  value={values.tags}
                  onChange={(event) => setField("tags", event.target.value)}
                />
              </Field>
              <Field label="许可" htmlFor="block-license">
                <input
                  id="block-license"
                  className="input"
                  value={values.license}
                  onChange={(event) => setField("license", event.target.value)}
                />
              </Field>
              <Field label="排序值" htmlFor="block-sort">
                <input
                  id="block-sort"
                  className="input"
                  type="number"
                  value={values.sortOrder}
                  onChange={(event) => setField("sortOrder", event.target.value)}
                />
              </Field>
            </div>

            <div className="switch-row">
              <label className="switch">
                <input
                  type="checkbox"
                  checked={values.featured}
                  onChange={(event) => setField("featured", event.target.checked)}
                />
                设为精选
              </label>
            </div>
          </div>
        </div>

        <div
          className="tab-panel"
          role="tabpanel"
          id="block-panel-demo"
          aria-labelledby="block-tab-demo"
          hidden={activeTab !== "demo"}
        >
          <div className="form-section">
            <div className="field-row field-row--2">
              <Field label="演示来源" htmlFor="block-demo-kind">
                <select
                  id="block-demo-kind"
                  className="select-input"
                  value={values.demoKind}
                  onChange={(event) => setDemoKind(event.target.value as DemoKind)}
                >
                  <option value="react">仓库组件（react）</option>
                  <option value="html">单文件 HTML（html）</option>
                </select>
              </Field>

              {values.demoKind === "react" ? (
                <Field
                  label="Demo"
                  htmlFor="block-demo-key"
                  required
                  error={demoKeyError}
                  hint={selectedDemo?.note}
                >
                  <select
                    id="block-demo-key"
                    className={inputClass("select-input", Boolean(demoKeyError))}
                    value={values.demoKey}
                    aria-invalid={Boolean(demoKeyError)}
                    onChange={(event) => setField("demoKey", event.target.value)}
                  >
                    <option value="">选择 Demo</option>
                    {demoEntries.map((entry) => (
                      <option key={entry.key} value={entry.key}>
                        {entry.name}（{entry.key}）
                      </option>
                    ))}
                  </select>
                </Field>
              ) : null}
            </div>

            {values.demoKind === "html" ? (
              <Field
                label="HTML"
                htmlFor="block-html-demo"
                error={htmlDemoError}
                hint="完整单文件，含样式与脚本"
              >
                <textarea
                  id="block-html-demo"
                  className={inputClass("textarea textarea--code", Boolean(htmlDemoError))}
                  value={values.htmlDemo}
                  aria-invalid={Boolean(htmlDemoError)}
                  onChange={(event) => setField("htmlDemo", event.target.value)}
                  spellCheck={false}
                />
              </Field>
            ) : null}
          </div>
        </div>

        <div
          className="tab-panel"
          role="tabpanel"
          id="block-panel-params"
          aria-labelledby="block-tab-params"
          hidden={activeTab !== "params"}
        >
          <div className="form-section">
            <div className={styles.subBlock}>
              <h2 className={styles.subTitle}>对外参数</h2>
              <PropsEditor rows={values.props} onChange={(rows) => setField("props", rows)} />
            </div>

            <div className={styles.subBlock}>
              <h2 className={styles.subTitle}>可调控制器</h2>
              <ControlsEditor
                rows={values.controls}
                onChange={(rows) => setField("controls", rows)}
              />
            </div>
          </div>
        </div>

        <div
          className="tab-panel"
          role="tabpanel"
          id="block-panel-prompt"
          aria-labelledby="block-tab-prompt"
          hidden={activeTab !== "prompt"}
        >
          <div className="form-section">
            <Field
              label="提示词"
              htmlFor="block-prompt"
              hint="交给 AI 复现这个效果用；只写最终形态与手感，不写实现方式。"
            >
              <textarea
                id="block-prompt"
                className={`textarea ${styles.tallTextarea}`}
                value={values.prompt}
                onChange={(event) => setField("prompt", event.target.value)}
              />
            </Field>

            <Field label="源码" htmlFor="block-source">
              <textarea
                id="block-source"
                className="textarea textarea--code"
                value={values.sourceCode}
                onChange={(event) => setField("sourceCode", event.target.value)}
                spellCheck={false}
              />
            </Field>
          </div>
        </div>
      </div>

      {bannerError ? (
        <p className={styles.errorBanner} role="alert">
          {bannerError}
        </p>
      ) : null}

      <div className="form-actions">
        <button className="btn btn--primary" type="submit" disabled={saving}>
          {saving ? "保存中…" : mode === "create" ? "创建条目" : "保存修改"}
        </button>
        <Link href="/admin" className="btn btn--ghost">
          取消
        </Link>
        <span className="form-actions__spacer" />
        {success ? (
          <span className={styles.saveNote} role="status">
            {success}
          </span>
        ) : null}
        <span className="status-pill" data-status={values.status}>
          {values.status === "published" ? "已发布" : "草稿"}
        </span>
      </div>
    </form>
  );
}
