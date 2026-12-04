"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import MagneticButton from "./magnetic-button";
import CardFlip from "./card-flip";

/** 批次 E 的 Demo 注册表（magnetic-button / card-flip）。 */
export const BATCH_E: Record<string, ComponentType<DemoProps>> = {
  "magnetic-button": MagneticButton,
  "card-flip": CardFlip,
};
