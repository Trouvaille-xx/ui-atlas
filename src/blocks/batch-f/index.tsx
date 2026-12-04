"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import StackShuffle from "./stack-shuffle";
import HoldRecord from "./hold-record";

/** 批次 F 的 Demo 注册表（stack-shuffle / hold-record）。 */
export const BATCH_F: Record<string, ComponentType<DemoProps>> = {
  "stack-shuffle": StackShuffle,
  "hold-record": HoldRecord,
};
