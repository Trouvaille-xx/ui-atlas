"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import TypeScramble from "./type-scramble";
import CountOdometer from "./count-odometer";
import AccordionPeek from "./accordion-peek";
import StickyCollapseNav from "./sticky-collapse-nav";
import DragTrash from "./drag-trash";

/** 批次 H 的 Demo 注册表（type-scramble / count-odometer / accordion-peek / sticky-collapse-nav / drag-trash）。 */
export const BATCH_H: Record<string, ComponentType<DemoProps>> = {
  "type-scramble": TypeScramble,
  "count-odometer": CountOdometer,
  "accordion-peek": AccordionPeek,
  "sticky-collapse-nav": StickyCollapseNav,
  "drag-trash": DragTrash,
};
