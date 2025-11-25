import { parse } from "pgsql-ast-parser";
import type { SchemaIR, TableIR, ColumnIR, ForeignKeyIR } from "@/packages/core/schema-ir";

type Obj = Record<string, unknown>;

function isObj(v: unknown): v is Obj {
  return typeof v === "object" && v !== null;
}

function getProp<T = unknown>(obj: Obj, key: string): T | undefined {
  return obj[key] as T | undefined;
}

function getName(v: unknown): string | null {
  if (typeof v === "string") return v;

  if (isObj(v)) {
    const name = getProp<string>(v, "name");
    if (typeof name === "string") return name;

    const table = getProp<unknown>(v, "table");
    if (isObj(table)) {
      const tName = getProp<string>(table, "name");
      if (typeof tName === "string") return tName;
    }
  }

  return null;
}

function getNames(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  return arr.map((item) => getName(item)).filter((x): x is string => Boolean(x));
}

function isColumnDef(c: unknown): c is Obj {
  return isObj(c) && "name" in c;
}

function toPrimitiveDefault(v: unknown): string | number | boolean | null | undefined {
  if (v === null) return null;
  if (typeof v === "string") return v;
  if (typeof v === "number") return v;
  if (typeof v === "boolean") return v;
  return undefined;
}

function isForeignLike(cons: Obj): boolean {
  const type = getProp<string>(cons, "type");
  return (
    type === "foreign key" ||
    type === "references" ||
    "foreignTable" in cons ||
    "references" in cons
  );
}

function extractRef(cons: Obj): { refTable: string | null; refCols: string[] } {
  const refTable =
    getName(getProp(cons, "foreignTable")) ??
    getName(getProp(cons, "references")) ??
    getName(getProp(cons, "refTable"));

  const refCols =
    getNames(getProp(cons, "columns")) ||
    getNames(getProp(cons, "foreignColumns")) ||
    getNames(getProp(cons, "refColumns"));

  return { refTable, refCols };
}

export function parsePostgresDDL(sql: string): SchemaIR {
  const ast = parse(sql);
  const tables: TableIR[] = [];

  for (const stmt of ast) {
    if (!isObj(stmt)) continue;

    const type = getProp<string>(stmt, "type");
    if (type !== "create table") continue;

    const tableName = getName(getProp(stmt, "name"));
    if (!tableName) continue;

    const columns: ColumnIR[] = [];
    const primaryKey: string[] = [];
    const foreignKeys: ForeignKeyIR[] = [];

    const colsRaw = Array.isArray(getProp(stmt, "columns"))
      ? (getProp(stmt, "columns") as unknown[])
      : [];

    for (const colRaw of colsRaw) {
      if (!isColumnDef(colRaw)) continue;

      const colName = getName(colRaw.name);
      if (!colName) continue;

      const constraintsRaw = Array.isArray(colRaw.constraints)
        ? (colRaw.constraints as unknown[]).filter(isObj)
        : [];

      const has = (t: string): boolean =>
        constraintsRaw.some((c) => getProp<string>(c, "type") === t);

      const defaultCons = constraintsRaw.find((c) => getProp<string>(c, "type") === "default");

      const dataTypeObj = getProp<unknown>(colRaw, "dataType");
      const dataType =
        isObj(dataTypeObj) && typeof getProp<string>(dataTypeObj, "name") === "string"
          ? (getProp<string>(dataTypeObj, "name") as string)
          : "unknown";

      let rawDefault: unknown;
      if (defaultCons && isObj(defaultCons)) {
        const valueObj = getProp<unknown>(defaultCons, "value");
        if (isObj(valueObj) && "value" in valueObj) {
          rawDefault = (valueObj as Obj).value;
        }
      }

      const col: ColumnIR = {
        name: colName,
        type: dataType,
        nullable: !has("not null"),
        unique: has("unique"),
        default: toPrimitiveDefault(rawDefault),
      };

      columns.push(col);

      if (has("primary key")) primaryKey.push(colName);

      // Inline FK on column
      const fkInline = constraintsRaw.find(isForeignLike);
      if (fkInline) {
        const { refTable, refCols } = extractRef(fkInline);
        if (refTable) {
          const onDelete = getProp<string>(fkInline, "onDelete");
          const onUpdate = getProp<string>(fkInline, "onUpdate");
          const name = getName(getProp(fkInline, "name") ?? getProp(fkInline, "constraintName"));

          foreignKeys.push({
            columns: [colName],
            refTable,
            refColumns: refCols.length ? refCols : ["id"],
            onDelete: typeof onDelete === "string" ? onDelete : undefined,
            onUpdate: typeof onUpdate === "string" ? onUpdate : undefined,
            name: name ?? undefined,
          });
        }
      }
    }

    // Table-level constraints (including composite PK/FK/UNIQUE)
    const consRaw = Array.isArray(getProp(stmt, "constraints"))
      ? (getProp(stmt, "constraints") as unknown[]).filter(isObj)
      : [];

    for (const cons of consRaw) {
      const cType = getProp<string>(cons, "type");
      if (typeof cType !== "string") continue;

      // Table-level primary key
      if (cType === "primary key") {
        primaryKey.push(...getNames(getProp(cons, "columns") ?? getProp(cons, "columnNames")));
      }

      // Table-level foreign keys
      if (isForeignLike(cons)) {
        const localCols = getNames(getProp(cons, "columns") ?? getProp(cons, "localColumns"));
        const { refTable, refCols } = extractRef(cons);

        if (refTable && localCols.length) {
          const onDelete = getProp<string>(cons, "onDelete");
          const onUpdate = getProp<string>(cons, "onUpdate");
          const name = getName(getProp(cons, "name") ?? getProp(cons, "constraintName"));

          foreignKeys.push({
            columns: localCols,
            refTable,
            refColumns: refCols.length ? refCols : ["id"],
            onDelete: typeof onDelete === "string" ? onDelete : undefined,
            onUpdate: typeof onUpdate === "string" ? onUpdate : undefined,
            name: name ?? undefined,
          });
        }
      }
    }

    const table: TableIR = {
      name: tableName,
      columns,
      primaryKey,
      foreignKeys,
    };

    tables.push(table);
  }

  return { tables };
}
