"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import WheelPicker from "./wheel-picker";

/** 批次 C 的 Demo 注册表（wheel-picker）。 */
export const BATCH_C: Record<string, ComponentType<DemoProps>> = {
  "wheel-picker": WheelPicker,
};
