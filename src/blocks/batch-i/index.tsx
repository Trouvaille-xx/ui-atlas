"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import SplitFlap from "./split-flap";

/** 批次 I 的 Demo 注册表（split-flap）。 */
export const BATCH_I: Record<string, ComponentType<DemoProps>> = {
  "split-flap": SplitFlap,
};
