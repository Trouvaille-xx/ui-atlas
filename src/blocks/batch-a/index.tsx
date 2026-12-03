"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import SwipeDeck from "./swipe-deck";
import RadialHold from "./radial-hold";

/**
 * 批次 A 的 Demo 注册表（swipe-deck / radial-hold）。
 * 组件就在本目录，key 与条目 slug、manifest 的 key 保持一致。
 */
export const BATCH_A: Record<string, ComponentType<DemoProps>> = {
  "swipe-deck": SwipeDeck,
  "radial-hold": RadialHold,
};
