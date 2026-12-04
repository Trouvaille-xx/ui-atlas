"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import BlindPull from "./blind-pull";
import Typewriter from "./typewriter";
import VinylScratch from "./vinyl-scratch";
import Xylophone from "./xylophone";
import BrushStroke from "./brush-stroke";

/** 批次 O 的 Demo 注册表（blind-pull / typewriter / vinyl-scratch / xylophone / brush-stroke）。 */
export const BATCH_O: Record<string, ComponentType<DemoProps>> = {
  "blind-pull": BlindPull,
  typewriter: Typewriter,
  "vinyl-scratch": VinylScratch,
  xylophone: Xylophone,
  "brush-stroke": BrushStroke,
};
