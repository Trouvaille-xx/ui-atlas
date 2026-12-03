"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "../types";
import styles from "./inline-edit.module.css";

const COLUMNS = ["负责人", "状态"];
const FULL_ROWS = [
  ["陈默", "进行中"],
  ["林岸", "待评审"],
  ["周野", "已归档"],
  ["苏禾", "未开始"],
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export default function InlineEdit({ params }: DemoProps) {
  const rowCount = clamp(Math.round(Number(params.rows ?? 3)), 2, 4);
  const strict = clamp(Number(params.strict ?? 55), 0, 100);

  const [data, setData] = useState<string[][]>(() => FULL_ROWS.map((row) => [...row]));
  const [editing, setEditing] = useState<{ row: number; col: number } | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<{ row: number; col: number } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const savedTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  useEffect(() => {
    if (editing && editing.row >= rowCount) setEditing(null);
  }, [editing, rowCount]);

  useEffect(() => {
    if (!editing) return;
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    input.select();
  }, [editing]);

  function required(col: number) {
    return strict > 0 && (col === 0 || strict >= 60);
  }

  function flash(text: string) {
    setSaved(text);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(null), 1800);
  }

  function save() {
    if (!editing) return false;
    const value = draft.trim();
    if (value === "" && required(editing.col)) {
      setError(editing);
      return false;
    }
    const { row, col } = editing;
    setData((rows) =>
      rows.map((cells, ri) => (ri === row ? cells.map((cell, ci) => (ci === col ? value : cell)) : cells)),
    );
    setEditing(null);
    setError(null);
    flash(`${COLUMNS[col]}已保存`);
    return true;
  }

  function startEdit(row: number, col: number) {
    setError(null);
    setDraft(data[row][col]);
    setEditing({ row, col });
  }

  function cancel() {
    setEditing(null);
    setError(null);
  }

  function move(delta: number) {
    if (!editing) return;
    const total = rowCount * COLUMNS.length;
    const index = editing.row * COLUMNS.length + editing.col + delta;
    const next = (index + total) % total;
    const cell = { row: Math.floor(next / COLUMNS.length), col: next % COLUMNS.length };
    setError(null);
    setDraft(data[cell.row][cell.col]);
    setEditing(cell);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      save();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancel();
    } else if (event.key === "Tab") {
      event.preventDefault();
      if (save()) move(event.shiftKey ? -1 : 1);
    }
  }

  return (
    <div className={styles.root} data-editing={editing !== null}>
      <div className={styles.hud} aria-hidden="true">
        <span>INLINE · EDIT</span>
        <span>{String(rowCount).padStart(2, "0")} ROWS</span>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.slice(0, rowCount).map((row, ri) => (
            <tr key={ri}>
              {row.map((value, ci) => {
                const isEditing = editing?.row === ri && editing.col === ci;
                const isError = error?.row === ri && error.col === ci;
                return (
                  <td key={ci} className={styles.cell}>
                    {isEditing ? (
                      <input
                        ref={inputRef}
                        className={styles.input}
                        data-error={isError}
                        value={draft}
                        aria-label={`编辑第 ${ri + 1} 行${COLUMNS[ci]}`}
                        aria-invalid={isError}
                        onChange={(event) => {
                          setDraft(event.target.value);
                          if (error) setError(null);
                        }}
                        onKeyDown={handleKeyDown}
                        onBlur={save}
                      />
                    ) : (
                      <button
                        type="button"
                        className={styles.value}
                        data-empty={!value}
                        aria-label={`${COLUMNS[ci]}：${value || "空"}，点击编辑`}
                        onClick={() => startEdit(ri, ci)}
                      >
                        {value || "—"}
                      </button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className={styles.tip} data-error={!!error} aria-live="polite">
        {error ? `${COLUMNS[error.col]}不能为空` : saved || "—"}
      </div>
    </div>
  );
}
