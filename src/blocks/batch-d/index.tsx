"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import MeterBars from "./meter-bars";
import ImageCompare from "./image-compare";
import MemeCaption from "./meme-caption";

/**
 * 批次 D 的 Demo 注册表（meter-bars / image-compare / meme-caption）。
 * 组件就在本目录，key 与条目 slug、manifest 的 key 保持一致。
 */
export const BATCH_D: Record<string, ComponentType<DemoProps>> = {
  "meter-bars": MeterBars,
  "image-compare": ImageCompare,
  "meme-caption": MemeCaption,
};
