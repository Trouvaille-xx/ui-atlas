"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import ElasticGrid from "./elastic-grid";
import FoldPanel from "./fold-panel";
import WaveText from "./wave-text";

/** 批次 J 的 Demo 注册表（elastic-grid / fold-panel / wave-text）。 */
export const BATCH_J: Record<string, ComponentType<DemoProps>> = {
  "elastic-grid": ElasticGrid,
  "fold-panel": FoldPanel,
  "wave-text": WaveText,
};
