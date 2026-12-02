import { INTERACTIONS, STRUCTURALS } from "@/lib/taxonomy";
import type {
  BlockInput,
  BlockProp,
  BlockStatus,
  ControlDef,
  ControlType,
  DemoKind,
} from "@/lib/types";

const STRUCTURAL_SLUGS = new Set(STRUCTURALS.map((item) => item.slug));
const INTERACTION_SLUGS = new Set(INTERACTIONS.map((item) => item.slug));

export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

function readText(value: unknown): string {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function readOptionalText(value: unknown): string | null {
  const text = readText(value).trim();
  return text ? text : null;
}

function readList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  for (const item of value) {
    const text = readText(item).trim();
    if (text && !result.includes(text)) result.push(text);
  }
  return result;
}

function readNumber(value: unknown): number | undefined {
  if (value === "" || value == null) return undefined;
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

function sanitizeProps(value: unknown): BlockProp[] {
  if (!Array.isArray(value)) return [];
  const props: BlockProp[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const name = readText(row.name).trim();
    if (!name) continue;
    props.push({
      name,
      type: readText(row.type).trim() || "string",
      defaultValue: readText(row.defaultValue),
      description: readText(row.description).trim(),
    });
  }
  return props;
}

function sanitizeControls(value: unknown): ControlDef[] {
  if (!Array.isArray(value)) return [];
  const controls: ControlDef[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const key = readText(row.key).trim();
    if (!key) continue;

    const type: ControlType = row.type === "select" ? "select" : "range";
    const control: ControlDef = {
      key,
      label: readText(row.label).trim() || key,
      type,
      defaultValue:
        type === "range" ? (readNumber(row.defaultValue) ?? 0) : readText(row.defaultValue).trim(),
    };

    const hint = readText(row.hint).trim();
    if (hint) control.hint = hint;

    if (type === "range") {
      const min = readNumber(row.min);
      const max = readNumber(row.max);
      const step = readNumber(row.step);
      if (min !== undefined) control.min = min;
      if (max !== undefined) control.max = max;
      if (step !== undefined) control.step = step;
    } else {
      control.options = readList(row.options);
    }

    controls.push(control);
  }
  return controls;
}

/** 把请求体收敛成可写库的字段；partial 用于 PATCH，只处理出现的键。 */
export function parseBlockInput(
  raw: unknown,
  options: { partial: boolean },
): Partial<BlockInput> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new InputError("请求内容无效");
  }

  const body = raw as Record<string, unknown>;
  const patch: Partial<BlockInput> = {};
  const has = (key: string) => Object.prototype.hasOwnProperty.call(body, key);

  if (!options.partial || has("title")) {
    const title = readText(body.title).trim();
    if (!title) throw new InputError("标题不能为空");
    patch.title = title;
  }

  if (!options.partial || has("structural")) {
    const structural = readText(body.structural).trim();
    if (!STRUCTURAL_SLUGS.has(structural)) throw new InputError("请选择结构组件分类");
    patch.structural = structural;
  }

  if (has("slug")) patch.slug = readText(body.slug).trim();
  if (has("summary")) patch.summary = readText(body.summary).trim();
  if (has("description")) patch.description = readText(body.description).trim();
  if (has("usage")) patch.usage = readText(body.usage).trim();
  if (has("interactions")) {
    patch.interactions = readList(body.interactions).filter((item) => INTERACTION_SLUGS.has(item));
  }
  if (has("tags")) patch.tags = readList(body.tags);
  if (has("demoKind")) {
    patch.demoKind = (body.demoKind === "html" ? "html" : "react") as DemoKind;
  }
  if (has("demoKey")) patch.demoKey = readOptionalText(body.demoKey);
  if (has("htmlDemo")) patch.htmlDemo = readOptionalText(body.htmlDemo);
  if (has("props")) patch.props = sanitizeProps(body.props);
  if (has("controls")) patch.controls = sanitizeControls(body.controls);
  if (has("prompt")) patch.prompt = readText(body.prompt);
  if (has("sourceCode")) patch.sourceCode = readOptionalText(body.sourceCode);
  if (has("license")) patch.license = readText(body.license).trim() || "MIT";
  if (has("status")) {
    patch.status = (body.status === "published" ? "published" : "draft") as BlockStatus;
  }
  if (has("featured")) patch.featured = Boolean(body.featured);
  if (has("sortOrder")) patch.sortOrder = readNumber(body.sortOrder) ?? 0;

  // 演示来源互斥：react 只保留 demoKey，html 只保留 htmlDemo。
  if (!options.partial) {
    if ((patch.demoKind ?? "react") === "html") patch.demoKey = null;
    else patch.htmlDemo = null;
  } else if (patch.demoKind === "html") {
    patch.demoKey = null;
  } else if (patch.demoKind === "react") {
    patch.htmlDemo = null;
  }

  return patch;
}
