"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import MagneticFilings from "./magnetic-filings";
import Slinky from "./slinky";
import MarbleSettle from "./marble-settle";
import MagneticParticles from "./magnetic-particles";
import PaperFold from "./paper-fold";

/** 批次 L 的 Demo 注册表（magnetic-filings / slinky / marble-settle / magnetic-particles / paper-fold）。 */
export const BATCH_L: Record<string, ComponentType<DemoProps>> = {
  "magnetic-filings": MagneticFilings,
  slinky: Slinky,
  "marble-settle": MarbleSettle,
  "magnetic-particles": MagneticParticles,
  "paper-fold": PaperFold,
};
