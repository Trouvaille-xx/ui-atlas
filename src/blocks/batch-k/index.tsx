"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import AccordionStack from "./accordion-stack";
import GravityCards from "./gravity-cards";
import WaterRipple from "./water-ripple";
import SandPour from "./sand-pour";
import DiceRoll from "./dice-roll";

/** 批次 K 的 Demo 注册表（accordion-stack / gravity-cards / water-ripple / sand-pour / dice-roll）。 */
export const BATCH_K: Record<string, ComponentType<DemoProps>> = {
  "accordion-stack": AccordionStack,
  "gravity-cards": GravityCards,
  "water-ripple": WaterRipple,
  "sand-pour": SandPour,
  "dice-roll": DiceRoll,
};
