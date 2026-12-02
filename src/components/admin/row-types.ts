import type { ControlType } from "@/lib/types";

export type EditablePropRow = {
  rowId: string;
  name: string;
  type: string;
  defaultValue: string;
  description: string;
};

export type EditableControlRow = {
  rowId: string;
  key: string;
  label: string;
  type: ControlType;
  min: string;
  max: string;
  step: string;
  options: string;
  defaultValue: string;
  hint: string;
};
