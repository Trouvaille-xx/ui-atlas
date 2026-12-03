"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import MagneticButton from "./magnetic-button";
import PullRefresh from "./pull-refresh";
import ScrubTimeline from "./scrub-timeline";
import RubberBandScroll from "./rubber-band-scroll";
import CardFlip from "./card-flip";

/** 批次 E 的 Demo 注册表（magnetic-button / pull-refresh / scrub-timeline / rubber-band-scroll / card-flip）。 */
export const BATCH_E: Record<string, ComponentType<DemoProps>> = {
  "magnetic-button": MagneticButton,
  "pull-refresh": PullRefresh,
  "scrub-timeline": ScrubTimeline,
  "rubber-band-scroll": RubberBandScroll,
  "card-flip": CardFlip,
};
