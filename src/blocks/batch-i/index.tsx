"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import SplitFlap from "./split-flap";
import PaperTear from "./paper-tear";
import InkDrop from "./ink-drop";
import DominoChain from "./domino-chain";
import SpringChain from "./spring-chain";

/** 批次 I 的 Demo 注册表（split-flap / paper-tear / ink-drop / domino-chain / spring-chain）。 */
export const BATCH_I: Record<string, ComponentType<DemoProps>> = {
  "split-flap": SplitFlap,
  "paper-tear": PaperTear,
  "ink-drop": InkDrop,
  "domino-chain": DominoChain,
  "spring-chain": SpringChain,
};
