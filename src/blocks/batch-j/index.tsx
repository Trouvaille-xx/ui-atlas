"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import ElasticGrid from "./elastic-grid";
import FoldPanel from "./fold-panel";
import StickerPeel from "./sticker-peel";
import RubberStamp from "./rubber-stamp";
import WaveText from "./wave-text";

/** 批次 J 的 Demo 注册表（elastic-grid / fold-panel / sticker-peel / rubber-stamp / wave-text）。 */
export const BATCH_J: Record<string, ComponentType<DemoProps>> = {
  "elastic-grid": ElasticGrid,
  "fold-panel": FoldPanel,
  "sticker-peel": StickerPeel,
  "rubber-stamp": RubberStamp,
  "wave-text": WaveText,
};
