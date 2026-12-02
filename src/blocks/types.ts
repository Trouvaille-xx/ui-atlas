"use client";

export interface DemoProps {
  /** 详情页控件输出的参数，和条目里的 controls 一一对应。 */
  params: Record<string, string | number>;
}

export type DemoComponent = (props: DemoProps) => React.JSX.Element;
