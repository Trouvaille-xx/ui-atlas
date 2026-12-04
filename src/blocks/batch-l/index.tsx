"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import MagneticFilings from "./magnetic-filings";
import SpringPanel from "./spring-panel";
import MarbleSettle from "./marble-settle";
import MagneticParticles from "./magnetic-particles";

/** 批次 L 的 Demo 注册表（magnetic-filings / spring-panel / marble-settle / magnetic-particles）。 */
export const BATCH_L: Record<string, ComponentType<DemoProps>> = {
  "magnetic-filings": MagneticFilings,
  "spring-panel": SpringPanel,
  "marble-settle": MarbleSettle,
  "magnetic-particles": MagneticParticles,
};
