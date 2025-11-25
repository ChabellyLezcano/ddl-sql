"use client";

import { useErdStore } from "@/store/erdStore";

export default function ErrorPanel() {
  const errors = useErdStore((s) => s.errors);

  if (!errors || errors.length === 0) return null;

  return (
    <div className="mt-4 rounded-xl border border-danger/40 bg-danger/10 p-3">
      <h3 className="text-sm font-semibold text-danger mb-2">SQL Syntax Errors</h3>
      <ul className="space-y-2">
        {errors.map((e, i) => (
          <li key={i} className="text-sm text-text">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{e.message}</span>
              {(e.line || e.column) && (
                <span className="text-xs text-textSoft">
                  {e.line ? `line ${e.line}` : ""}
                  {e.column ? `, col ${e.column}` : ""}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
