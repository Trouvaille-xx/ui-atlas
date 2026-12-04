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
import { BATCH_E } from "./batch-e";
import { BATCH_F } from "./batch-f";
import { BATCH_G } from "./batch-g";
import { BATCH_H } from "./batch-h";
import { BATCH_I } from "./batch-i";
import { BATCH_J } from "./batch-j";
import { BATCH_K } from "./batch-k";
import { BATCH_L } from "./batch-l";
import { BATCH_M } from "./batch-m";
import { BATCH_N } from "./batch-n";
import { BATCH_O } from "./batch-o";
import { BATCH_P } from "./batch-p";

/**
 * Demo 注册表：真实可运行的组件都挂在这里。
 * key 与条目里的 demoKey 对应；新增组件时同时更新 manifest。
 * 批次目录之间互不冲突，可并行开发。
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
  ...BATCH_E,
  ...BATCH_F,
  ...BATCH_G,
  ...BATCH_H,
  ...BATCH_I,
  ...BATCH_J,
  ...BATCH_K,
  ...BATCH_L,
  ...BATCH_M,
  ...BATCH_N,
  ...BATCH_O,
  ...BATCH_P,
};
