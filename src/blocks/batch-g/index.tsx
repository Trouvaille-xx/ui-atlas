"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import Slingshot from "./slingshot";
import ScratchReveal from "./scratch-reveal";
import DragSelect from "./drag-select";
import SplitResize from "./split-resize";
import SwipeActions from "./swipe-actions";

/** 批次 G 的 Demo 注册表（slingshot / scratch-reveal / drag-select / split-resize / swipe-actions）。 */
export const BATCH_G: Record<string, ComponentType<DemoProps>> = {
  slingshot: Slingshot,
  "scratch-reveal": ScratchReveal,
  "drag-select": DragSelect,
  "split-resize": SplitResize,
  "swipe-actions": SwipeActions,
};
