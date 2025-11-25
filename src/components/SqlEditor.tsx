"use client";

import { useMemo } from "react";
import { generateERD } from "@/app/actions";
import { useErdStore } from "@/store/erdStore";
import { Button } from "@/components/ui/Button";

/**
 * SQL keywords to highlight.
 */
const KEYWORDS = new Set([
  "select",
  "from",
  "where",
  "join",
  "left",
  "right",
  "inner",
  "outer",
  "full",
  "cross",
  "on",
  "group",
  "by",
  "order",
  "having",
  "limit",
  "offset",
  "distinct",
  "create",
  "table",
  "alter",
  "drop",
  "truncate",
  "insert",
  "into",
  "values",
  "update",
  "set",
  "delete",
  "primary",
  "key",
  "foreign",
  "references",
  "constraint",
  "unique",
  "check",
  "default",
  "null",
  "not",
  "and",
  "or",
  "as",
  "in",
  "is",
  "like",
  "between",
  "exists",
  "union",
  "all",
  "case",
  "when",
  "then",
  "else",
  "end",
  "returning",
]);

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type Tok =
  | { type: "kw"; v: string }
  | { type: "str"; v: string }
  | { type: "num"; v: string }
  | { type: "com"; v: string }
  | { type: "id"; v: string }
  | { type: "ws"; v: string }
  | { type: "sym"; v: string };

/**
 * Minimal SQL tokenizer for client-side highlighting.
 */
function tokenizeSql(input: string): Tok[] {
  const s = input;
  const out: Tok[] = [];
  let i = 0;

  const isAlpha = (c: string) => /[a-zA-Z_]/.test(c);
  const isNum = (c: string) => /[0-9]/.test(c);
  const isAlnum = (c: string) => /[a-zA-Z0-9_]/.test(c);

  while (i < s.length) {
    const c = s[i];
    const n = s[i + 1];

    // Line comment: --
    if (c === "-" && n === "-") {
      let j = i + 2;
      while (j < s.length && s[j] !== "\n") j++;
      out.push({ type: "com", v: s.slice(i, j) });
      i = j;
      continue;
    }

    // Block comment: /* ... */
    if (c === "/" && n === "*") {
      let j = i + 2;
      while (j < s.length && !(s[j] === "*" && s[j + 1] === "/")) j++;
      j = Math.min(j + 2, s.length);
      out.push({ type: "com", v: s.slice(i, j) });
      i = j;
      continue;
    }

    // Single-quoted string
    if (c === "'") {
      let j = i + 1;
      while (j < s.length) {
        if (s[j] === "'" && s[j + 1] === "'") {
          j += 2;
          continue;
        }
        if (s[j] === "'") {
          j++;
          break;
        }
        j++;
      }
      out.push({ type: "str", v: s.slice(i, j) });
      i = j;
      continue;
    }

    // Double-quoted identifier
    if (c === '"') {
      let j = i + 1;
      while (j < s.length && s[j] !== '"') j++;
      j = Math.min(j + 1, s.length);
      out.push({ type: "id", v: s.slice(i, j) });
      i = j;
      continue;
    }

    // Whitespace
    if (/\s/.test(c)) {
      let j = i + 1;
      while (j < s.length && /\s/.test(s[j])) j++;
      out.push({ type: "ws", v: s.slice(i, j) });
      i = j;
      continue;
    }

    // Number
    if (isNum(c)) {
      let j = i + 1;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      out.push({ type: "num", v: s.slice(i, j) });
      i = j;
      continue;
    }

    // Word / keyword
    if (isAlpha(c)) {
      let j = i + 1;
      while (j < s.length && isAlnum(s[j])) j++;
      const word = s.slice(i, j);

      if (KEYWORDS.has(word.toLowerCase())) {
        out.push({ type: "kw", v: word });
      } else {
        out.push({ type: "id", v: word });
      }

      i = j;
      continue;
    }

    // Symbol
    out.push({ type: "sym", v: c });
    i++;
  }

  return out;
}

/**
 * High-contrast palette for dark background.
 */
function highlightSql(input: string) {
  const tokens = tokenizeSql(input);
  return tokens
    .map((t) => {
      const v = escapeHtml(t.v);
      switch (t.type) {
        case "kw":
          return `<span style="color:#5AD1FF;font-weight:700">${v}</span>`;
        case "str":
          return `<span style="color:#FFD58A">${v}</span>`;
        case "num":
          return `<span style="color:#8CFFB8">${v}</span>`;
        case "com":
          return `<span style="color:#8A93A8;font-style:italic">${v}</span>`;
        case "id":
          return `<span style="color:#F5F7FF">${v}</span>`;
        case "sym":
          return `<span style="color:#C7CDE0">${v}</span>`;
        case "ws":
        default:
          return v;
      }
    })
    .join("");
}

export default function SqlEditor() {
  const sql = useErdStore((s) => s.sql);
  const setSql = useErdStore((s) => s.setSql);
  const dialect = useErdStore((s) => s.dialect);
  const setDialect = useErdStore((s) => s.setDialect);

  const setErrors = useErdStore((s) => s.setErrors);
  const setLoading = useErdStore((s) => s.setLoading);
  const setGraph = useErdStore((s) => s.setGraph);
  const rfInstance = useErdStore((s) => s.rfInstance);
  const loading = useErdStore((s) => s.loading);

  const linesCount = useMemo(() => sql.split("\n").length, [sql]);
  const charsCount = useMemo(() => sql.length, [sql]);

  async function onGenerate() {
    setLoading(true);
    const res = await generateERD(sql, "postgres");

    if (res.errors) {
      setErrors(res.errors);
      setGraph([], []);
    } else {
      setErrors(null);
      setGraph(res.graph.nodes, res.graph.edges);
      setTimeout(() => rfInstance?.fitView({ padding: 0.2 }), 0);
    }

    setLoading(false);
  }

  function onClear() {
    setSql("");
    setErrors(null);
    setGraph([], []);
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Top toolbar */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-panelSoft px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-text">SQL DDL</span>
          <span className="rounded-md bg-panel px-2 py-0.5 text-[12px] font-extrabold text-textSoft border border-border bg-white text-black">
            {linesCount} lines
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-textSoft">Dialect</span>
          <select
            value={dialect}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "postgres") setDialect("postgres");
            }}
            className="bg-panel border border-border rounded-lg text-sm px-2 py-1 text-black bg-white
                       outline-none focus:ring-2 focus:ring-accent/40 text-text"
          >
            <option value="postgres">PostgreSQL</option>
          </select>
        </div>
      </div>

      {/* Editor with syntax highlight overlay */}
      <div className="relative">
        <pre
          aria-hidden
          className="min-h-[400px] w-full whitespace-pre-wrap wrap-break-word
                     font-mono text-[15px] leading-7
                     bg-[#101636] border border-border rounded-2xl p-4
                     text-text shadow-soft
                     pointer-events-none select-none"
          dangerouslySetInnerHTML={{ __html: highlightSql(sql) + "\n" }}
        />

        <textarea
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          spellCheck={false}
          disabled={loading}
          placeholder="Paste your PostgreSQL DDL here…"
          className="absolute inset-0 min-h-[400px] w-full resize-y
                     font-mono text-[15px] leading-7
                     bg-transparent border border-transparent rounded-2xl p-4
                     outline-none focus:ring-2 focus:ring-accent/45
                     text-transparent caret-[#68ff5a]
                     placeholder:text-textSoft/60
                     selection:bg-accent/35 selection:text-transparent
                     [-webkit-text-fill-color:transparent]"
        />
      </div>

      {/* Bottom bar */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-panelSoft px-3 py-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] font-extrabold text-textSoft">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
            Ready to parse
          </span>
          <span>•</span>
          <span>{charsCount.toLocaleString()} chars</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={onClear}
            disabled={loading || sql.trim().length === 0}
            className="min-w-[110px]"
          >
            Clear
          </Button>

          <Button
            variant="primary"
            onClick={onGenerate}
            disabled={loading}
            className="min-w-[180px]"
          >
            {loading ? "Generating..." : "Generate diagram"}
          </Button>
        </div>
      </div>
    </div>
  );
}
