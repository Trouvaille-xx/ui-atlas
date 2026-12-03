import type { DemoManifestEntry } from "../manifest";

/** 批次 F 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_F_MANIFEST: Record<string, DemoManifestEntry> = {
  "stack-shuffle": {
    key: "stack-shuffle",
    name: "Stack shuffle",
    file: "batch-f/stack-shuffle.tsx",
    note: "点最上面一张沿弧线甩到最底部，连续点击像洗牌",
  },
  "jelly-toggle": {
    key: "jelly-toggle",
    name: "Jelly toggle",
    file: "batch-f/jelly-toggle.tsx",
    note: "按下压扁、切换时液体过冲回弹的果冻开关",
  },
  "hold-record": {
    key: "hold-record",
    name: "Hold record",
    file: "batch-f/hold-record.tsx",
    note: "按住出波形与计时，松手显示时长，短按提示太短",
  },
  "dial-knob": {
    key: "dial-knob",
    name: "Dial knob",
    file: "batch-f/dial-knob.tsx",
    note: "绕圈拖动逐格吸附，超界回弹，刻度随位置点亮",
  },
  "gauge-pointer": {
    key: "gauge-pointer",
    name: "Gauge pointer",
    file: "batch-f/gauge-pointer.tsx",
    note: "拖动指针命中目标区间高亮，松手吸附刻度",
  },
};
