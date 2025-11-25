import type { SchemaIR, TableIR, ForeignKeyIR } from "./schema-ir";

function normalize(name: string) {
  return name.toLowerCase().replace(/"/g, "");
}

function pluralCandidates(base: string) {
  const cands = new Set<string>();
  cands.add(base);
  cands.add(base + "s");
  cands.add(base + "es");
  if (base.endsWith("y")) cands.add(base.slice(0, -1) + "ies");
  return [...cands];
}

function extractBaseNamesFromColumn(colNameRaw: string): string[] {
  const col = normalize(colNameRaw);
  const bases = new Set<string>();

  if (col.endsWith("_id")) bases.add(col.slice(0, -3));
  if (col.startsWith("id_") && col.length > 3) bases.add(col.slice(3));
  if (col.endsWith("id") && !col.includes("_")) bases.add(col.slice(0, -2));
  if (col.includes("_id_")) {
    const [left] = col.split("_id_");
    if (left) bases.add(left);
  }

  const parts = col.split("_").filter(Boolean);
  if (parts.length >= 2) bases.add(parts[parts.length - 1]);

  return [...bases].filter(Boolean);
}

export function inferRelationships(ir: SchemaIR): SchemaIR {
  const tables = ir.tables.map((t) => ({
    ...t,
    foreignKeys: [...t.foreignKeys],
  }));

  const tableByName = new Map(tables.map((t) => [normalize(t.name), t]));

  for (const table of tables) {
    const fksByColumn = new Map<string, ForeignKeyIR[]>();
    for (const fk of table.foreignKeys) {
      for (const col of fk.columns) {
        const key = normalize(col);
        const arr = fksByColumn.get(key) ?? [];
        arr.push(fk);
        fksByColumn.set(key, arr);
      }
    }

    for (const col of table.columns) {
      const colName = normalize(col.name);

      const baseNames = extractBaseNamesFromColumn(col.name);
      if (baseNames.length === 0) continue;

      let inferredRef: TableIR | null = null;
      for (const base of baseNames) {
        const candidates = pluralCandidates(base)
          .map(normalize)
          .map((c) => tableByName.get(c))
          .filter((t): t is TableIR => Boolean(t));
        if (candidates.length) {
          inferredRef = candidates[0];
          break;
        }
      }
      if (!inferredRef) continue;

      const inferredRefNameNorm = normalize(inferredRef.name);

      // si ya existe alguna FK desde esta columna hacia ESA tabla, no duplicamos
      const existingForThisCol = fksByColumn.get(colName) ?? [];
      const alreadyLinksThatTable = existingForThisCol.some(
        (fk) => normalize(fk.refTable) === inferredRefNameNorm,
      );
      if (alreadyLinksThatTable) continue;

      // si la columna está en una FK compuesta a otra tabla,
      // permitimos inferir una extra (tu caso)
      const refCol =
        inferredRef.columns.find((c) => normalize(c.name) === "id")?.name ??
        inferredRef.primaryKey[0] ??
        "id";

      const inferredFk: ForeignKeyIR = {
        columns: [col.name],
        refTable: inferredRef.name,
        refColumns: [refCol],
        name: `inferred_${table.name}_${col.name}`,
      };

      table.foreignKeys.push(inferredFk);
      const arr = fksByColumn.get(colName) ?? [];
      arr.push(inferredFk);
      fksByColumn.set(colName, arr);
    }
  }

  return { tables };
}
