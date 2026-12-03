"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import DragReorder from "./drag-reorder";
import SheetDrawer from "./sheet-drawer";
import ScrollReveal from "./scroll-reveal";

/**
 * 批次 B 的 Demo 注册表（drag-reorder / sheet-drawer / scroll-reveal）。
 * 组件就在本目录，key 与条目 slug、manifest 的 key 保持一致。
 */
export const BATCH_B: Record<string, ComponentType<DemoProps>> = {
  "drag-reorder": DragReorder,
  "sheet-drawer": SheetDrawer,
  "scroll-reveal": ScrollReveal,
};
