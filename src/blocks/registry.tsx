"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "./types";
import MagnetSelect from "./magnet-select";
import ElasticSlider from "./elastic-slider";
import JellyTabs from "./jelly-tabs";
import HoverDock from "./hover-dock";
import MorphLoader from "./morph-loader";
import { BATCH_A } from "./batch-a";
import { BATCH_B } from "./batch-b";
import { BATCH_C } from "./batch-c";
import { BATCH_D } from "./batch-d";

/**
 * Demo 注册表：真实可运行的组件都挂在这里。
 * key 与条目里的 demoKey 对应；新增组件时同时更新 manifest。
 * 批次 A/B 分别放在 batch-a、batch-b 目录，互不冲突。
 */
const CORE: Record<string, ComponentType<DemoProps>> = {
  "magnet-select": MagnetSelect,
  "elastic-slider": ElasticSlider,
  "jelly-tabs": JellyTabs,
  "hover-dock": HoverDock,
  "morph-loader": MorphLoader,
};

export const DEMO_REGISTRY: Record<string, ComponentType<DemoProps>> = {
  ...CORE,
  ...BATCH_A,
  ...BATCH_B,
  ...BATCH_C,
  ...BATCH_D,
};
