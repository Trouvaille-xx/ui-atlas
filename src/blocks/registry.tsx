"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "./types";
import MagnetSelect from "./magnet-select";
import ElasticSlider from "./elastic-slider";
import JellyTabs from "./jelly-tabs";
import HoverDock from "./hover-dock";
import MorphLoader from "./morph-loader";

/**
 * Demo 注册表：真实可运行的组件都挂在这里。
 * key 与条目里的 demoKey 对应；新增组件时同时更新 manifest.ts。
 */
export const DEMO_REGISTRY: Record<string, ComponentType<DemoProps>> = {
  "magnet-select": MagnetSelect,
  "elastic-slider": ElasticSlider,
  "jelly-tabs": JellyTabs,
  "hover-dock": HoverDock,
  "morph-loader": MorphLoader,
};
