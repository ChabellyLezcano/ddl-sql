export type SchemaIR = {
  tables: TableIR[];
};

export type TableIR = {
  name: string;
  columns: ColumnIR[];
  primaryKey: string[];
  foreignKeys: ForeignKeyIR[];
};

export type ColumnIR = {
  name: string;
  type: string;
  nullable: boolean;
  unique?: boolean;
  default?: string | number | boolean | null;
};

export type ForeignKeyIR = {
  columns: string[];
  refTable: string;
  refColumns: string[];
  onDelete?: string;
  onUpdate?: string;
  name?: string;
};
