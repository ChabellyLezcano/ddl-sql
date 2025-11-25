"use client";

import type { NodeProps } from "@xyflow/react";
import { Handle, Position } from "@xyflow/react";
import type { TableIR, ColumnIR, ForeignKeyIR } from "@/packages/core/schema-ir";

function hueFromName(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 360;
  }
  return hash;
}

function headerGradient(h: number) {
  const h2 = (h + 25) % 360;
  return `linear-gradient(135deg, hsla(${h}, 60%, 45%, 0.97), hsla(${h2}, 60%, 38%, 0.97))`;
}

function accentColor(h: number) {
  return `hsla(${h}, 75%, 52%, 1)`;
}

export default function TableNode({ data }: NodeProps) {
  const table = data as TableIR;
  const { name, columns, primaryKey, foreignKeys } = table;

  const h = hueFromName(name);

  const isPK = (col: string): boolean => primaryKey.includes(col);
  const isFK = (col: string): boolean =>
    foreignKeys.some((fk: ForeignKeyIR) => fk.columns.includes(col));

  return (
    <div
      className="w-[320px] rounded-2xl border border-border bg-white shadow-soft overflow-hidden"
      style={{ borderLeft: `5px solid ${accentColor(h)}` }}
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-border" style={{ background: headerGradient(h) }}>
        <h4 className="text-lg font-semibold tracking-wide text-white">{name}</h4>
        <p className="text-[14px] text-white/80">
          {columns.length} column{columns.length === 1 ? "" : "s"}
        </p>
      </div>

      {/* Columns */}
      <div className="px-3 py-2 text-sm">
        <ul className="divide-y divide-slate-200">
          {columns.map((c: ColumnIR) => {
            const pk = isPK(c.name);
            const fk = isFK(c.name);

            return (
              <li key={c.name} className="py-1.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  {/* Target handle (left) */}
                  <Handle
                    type="target"
                    position={Position.Left}
                    id={c.name}
                    className="w-2 h-2 bg-slate-300 border-none"
                  />

                  <span className="font-medium text-[18px] text-slate-900 truncate">{c.name}</span>

                  {pk && (
                    <span className="text-[12px] px-1.5 py-0.5 font-extrabold rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                      PK
                    </span>
                  )}

                  {fk && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-sky-100 text-sky-700 border border-sky-200">
                      FK
                    </span>
                  )}

                  {!c.nullable && (
                    <span className="text-[10px] font-bold text-slate-500">NOT NULL</span>
                  )}
                </div>

                {/* Source handle (right) + type */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-slate-500">{c.type}</span>
                  <Handle
                    type="source"
                    position={Position.Right}
                    id={c.name}
                    className="w-2 h-2 bg-emerald-400 border-none"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
