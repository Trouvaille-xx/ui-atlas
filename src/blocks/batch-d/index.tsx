"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import MeterBars from "./meter-bars";
import ImageCompare from "./image-compare";

/** 批次 D 的 Demo 注册表（meter-bars / image-compare）。 */
export const BATCH_D: Record<string, ComponentType<DemoProps>> = {
  "meter-bars": MeterBars,
  "image-compare": ImageCompare,
};
