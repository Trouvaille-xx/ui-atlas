"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import BalanceScale from "./balance-scale";
import ClothDrape from "./cloth-drape";
import BalloonInflate from "./balloon-inflate";
import CorkPop from "./cork-pop";
import DoorHinge from "./door-hinge";

/** 批次 N 的 Demo 注册表（balance-scale / cloth-drape / balloon-inflate / cork-pop / door-hinge）。 */
export const BATCH_N: Record<string, ComponentType<DemoProps>> = {
  "balance-scale": BalanceScale,
  "cloth-drape": ClothDrape,
  "balloon-inflate": BalloonInflate,
  "cork-pop": CorkPop,
  "door-hinge": DoorHinge,
};
