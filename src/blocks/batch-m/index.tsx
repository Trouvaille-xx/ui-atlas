"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import Zipper from "./zipper";
import BubbleWrap from "./bubble-wrap";
import PinArt from "./pin-art";
import GearTrain from "./gear-train";
import Pulley from "./pulley";

/** 批次 M 的 Demo 注册表（zipper / bubble-wrap / pin-art / gear-train / pulley）。 */
export const BATCH_M: Record<string, ComponentType<DemoProps>> = {
  zipper: Zipper,
  "bubble-wrap": BubbleWrap,
  "pin-art": PinArt,
  "gear-train": GearTrain,
  pulley: Pulley,
};
