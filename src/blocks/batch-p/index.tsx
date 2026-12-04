"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import LabyrinthTilt from "./labyrinth-tilt";
import Trampoline from "./trampoline";
import LiquidMerge from "./liquid-merge";
import RopeBridge from "./rope-bridge";
import SpinningTop from "./spinning-top";

/** 批次 P 的 Demo 注册表（labyrinth-tilt / trampoline / liquid-merge / rope-bridge / spinning-top）。 */
export const BATCH_P: Record<string, ComponentType<DemoProps>> = {
  "labyrinth-tilt": LabyrinthTilt,
  trampoline: Trampoline,
  "liquid-merge": LiquidMerge,
  "rope-bridge": RopeBridge,
  "spinning-top": SpinningTop,
};
