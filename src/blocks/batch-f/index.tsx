"use client";

import type { ComponentType } from "react";
import type { DemoProps } from "../types";
import StackShuffle from "./stack-shuffle";
import JellyToggle from "./jelly-toggle";
import HoldRecord from "./hold-record";
import DialKnob from "./dial-knob";
import GaugePointer from "./gauge-pointer";

/** 批次 F 的 Demo 注册表（stack-shuffle / jelly-toggle / hold-record / dial-knob / gauge-pointer）。 */
export const BATCH_F: Record<string, ComponentType<DemoProps>> = {
  "stack-shuffle": StackShuffle,
  "jelly-toggle": JellyToggle,
  "hold-record": HoldRecord,
  "dial-knob": DialKnob,
  "gauge-pointer": GaugePointer,
};
