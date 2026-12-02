"use client";

import { Plus, Trash } from "@/components/icons";
import type { EditablePropRow } from "./row-types";
import styles from "./admin.module.css";

type PropsEditorProps = {
  rows: EditablePropRow[];
  onChange: (rows: EditablePropRow[]) => void;
};

let added = 0;

export default function PropsEditor({ rows, onChange }: PropsEditorProps) {
  function updateRow(rowId: string, patch: Partial<EditablePropRow>) {
    onChange(rows.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row)));
  }

  function addRow() {
    added += 1;
    onChange([
      ...rows,
      {
        rowId: `prop-added-${added}`,
        name: "",
        type: "string",
        defaultValue: "",
        description: "",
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
              <span className="field__label">名称</span>
              <input
                className="input"
                value={row.name}
                onChange={(event) => updateRow(row.rowId, { name: event.target.value })}
                aria-label={`参数 ${index + 1} 名称`}
              />
            </label>
            <label className="field">
              <span className="field__label">类型</span>
              <input
                className="input"
                value={row.type}
                onChange={(event) => updateRow(row.rowId, { type: event.target.value })}
                aria-label={`参数 ${index + 1} 类型`}
              />
            </label>
            <label className="field">
              <span className="field__label">默认值</span>
              <input
                className="input"
                value={row.defaultValue}
                onChange={(event) => updateRow(row.rowId, { defaultValue: event.target.value })}
                aria-label={`参数 ${index + 1} 默认值`}
              />
            </label>
            <label className="field">
              <span className="field__label">说明</span>
              <input
                className="input"
                value={row.description}
                onChange={(event) => updateRow(row.rowId, { description: event.target.value })}
                aria-label={`参数 ${index + 1} 说明`}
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
          <Plus size={15} /> 添加参数
        </button>
      </div>
    </div>
  );
}
