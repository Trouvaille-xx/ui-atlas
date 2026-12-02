"use client";

import { Plus, Trash } from "@/components/icons";
import type { EditableControlRow } from "./row-types";
import styles from "./admin.module.css";

type ControlsEditorProps = {
  rows: EditableControlRow[];
  onChange: (rows: EditableControlRow[]) => void;
};

let added = 0;

export default function ControlsEditor({ rows, onChange }: ControlsEditorProps) {
  function updateRow(rowId: string, patch: Partial<EditableControlRow>) {
    onChange(rows.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row)));
  }

  function addRow() {
    added += 1;
    onChange([
      ...rows,
      {
        rowId: `control-added-${added}`,
        key: "",
        label: "",
        type: "range",
        min: "0",
        max: "100",
        step: "1",
        options: "",
        defaultValue: "50",
        hint: "",
      },
    ]);
  }

  function removeRow(rowId: string) {
    onChange(rows.filter((row) => row.rowId !== rowId));
  }

  return (
    <div className="row-editor">
      {rows.map((row, index) => (
        <div className="row-editor__item" key={row.rowId}>
          <div className="row-editor__grid">
            <label className="field">
              <span className="field__label">参数键</span>
              <input
                className="input"
                value={row.key}
                onChange={(event) => updateRow(row.rowId, { key: event.target.value })}
                aria-label={`控制器 ${index + 1} 参数键`}
              />
            </label>
            <label className="field">
              <span className="field__label">标签</span>
              <input
                className="input"
                value={row.label}
                onChange={(event) => updateRow(row.rowId, { label: event.target.value })}
                aria-label={`控制器 ${index + 1} 标签`}
              />
            </label>
            <label className="field">
              <span className="field__label">控件</span>
              <select
                className="select-input"
                value={row.type}
                onChange={(event) =>
                  updateRow(row.rowId, { type: event.target.value === "select" ? "select" : "range" })
                }
                aria-label={`控制器 ${index + 1} 控件类型`}
              >
                <option value="range">滑杆</option>
                <option value="select">下拉</option>
              </select>
            </label>
            <label className="field">
              <span className="field__label">默认值</span>
              <input
                className="input"
                type={row.type === "range" ? "number" : "text"}
                value={row.defaultValue}
                onChange={(event) => updateRow(row.rowId, { defaultValue: event.target.value })}
                aria-label={`控制器 ${index + 1} 默认值`}
              />
            </label>

            {row.type === "range" ? (
              <>
                <label className="field">
                  <span className="field__label">最小值</span>
                  <input
                    className="input"
                    type="number"
                    value={row.min}
                    onChange={(event) => updateRow(row.rowId, { min: event.target.value })}
                    aria-label={`控制器 ${index + 1} 最小值`}
                  />
                </label>
                <label className="field">
                  <span className="field__label">最大值</span>
                  <input
                    className="input"
                    type="number"
                    value={row.max}
                    onChange={(event) => updateRow(row.rowId, { max: event.target.value })}
                    aria-label={`控制器 ${index + 1} 最大值`}
                  />
                </label>
                <label className="field">
                  <span className="field__label">步长</span>
                  <input
                    className="input"
                    type="number"
                    value={row.step}
                    onChange={(event) => updateRow(row.rowId, { step: event.target.value })}
                    aria-label={`控制器 ${index + 1} 步长`}
                  />
                </label>
              </>
            ) : (
              <label className="field">
                <span className="field__label">选项</span>
                <input
                  className="input"
                  value={row.options}
                  placeholder="用逗号分隔"
                  onChange={(event) => updateRow(row.rowId, { options: event.target.value })}
                  aria-label={`控制器 ${index + 1} 选项`}
                />
              </label>
            )}

            <label className="field">
              <span className="field__label">提示</span>
              <input
                className="input"
                value={row.hint}
                onChange={(event) => updateRow(row.rowId, { hint: event.target.value })}
                aria-label={`控制器 ${index + 1} 提示`}
              />
            </label>
          </div>
          <div className="row-editor__foot">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => removeRow(row.rowId)}
            >
              <Trash size={15} /> 删除
            </button>
          </div>
        </div>
      ))}

      <div className={styles.addRow}>
        <button type="button" className="btn btn--sm" onClick={addRow}>
          <Plus size={15} /> 添加控制器
        </button>
      </div>
    </div>
  );
}
