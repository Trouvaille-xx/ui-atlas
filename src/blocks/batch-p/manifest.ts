import type { DemoManifestEntry } from "../manifest";

/** 批次 P 的 Demo 清单（纯元信息，不引 React）。 */
export const BATCH_P_MANIFEST: Record<string, DemoManifestEntry> = {
  "labyrinth-tilt": {
    key: "labyrinth-tilt",
    name: "Labyrinth tilt",
    file: "batch-p/labyrinth-tilt.tsx",
    note: "拖动倾斜木板，小球顺斜度在迷宫通道里滚动撞墙",
  },
  trampoline: {
    key: "trampoline",
    name: "Trampoline",
    file: "batch-p/trampoline.tsx",
    note: "下拉弹性网面松手弹球，抛球后弹跳逐次衰减",
  },
  "liquid-merge": {
    key: "liquid-merge",
    name: "Liquid merge",
    file: "batch-p/liquid-merge.tsx",
    note: "拖动液滴靠近拉出细颈并融合，拉开时细颈断开",
  },
  "rope-bridge": {
    key: "rope-bridge",
    name: "Rope bridge",
    file: "batch-p/rope-bridge.tsx",
    note: "按住绳身拉出起伏，松手后余波摆动回到垂弧",
  },
  "spinning-top": {
    key: "spinning-top",
    name: "Spinning top",
    file: "batch-p/spinning-top.tsx",
    note: "甩动陀螺高速旋转，减速时进动摇晃最后倒下",
  },
};
