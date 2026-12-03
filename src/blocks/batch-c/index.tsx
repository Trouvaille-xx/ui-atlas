"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import InlineEdit from "./inline-edit";
import CommandPalette from "./command-palette";
import WheelPicker from "./wheel-picker";

/**
 * 批次 C 的 Demo 注册表（inline-edit / command-palette / wheel-picker）。
 * 组件就在本目录，key 与条目 slug、manifest 的 key 保持一致。
 */
export const BATCH_C: Record<string, ComponentType<DemoProps>> = {
  "inline-edit": InlineEdit,
  "command-palette": CommandPalette,
  "wheel-picker": WheelPicker,
};
