import { ResourceType, Point } from "./types";

export interface OpenableResource {
  id: string;
  name: string;
  resource_type: ResourceType;
}

export interface Project {
  id: string;
  name: string;
  thumbnail_url: string | null;
  root_folder_id: string;
}

export interface Folder {
  id: string;
  name: string;
  parent_id: string | null;
}

export interface File extends OpenableResource {
  folder_id: string;
  ui_metadata: Record<string, any>;
}

export interface Tab {
  id: string;
  entity_ref: OpenableResource;
}

export interface Table {
  id: string;
  order_id: number;
  name: string;
  origin: Point;
  ui_metadata: Record<string, any>;
}

export interface TableColumn {
  id: string;
  table_id: string;
  parent_id: string | null;
  order_id: number;
  field: string;
  text: string;
  type: string;
  target_table_id: string | null;
  target_column_id: string | null;
  width: number;
  ui_metadata: Record<string, any>;
  is_deleted: boolean;
}

export interface TableRow {
  id: string;
  table_id: string;
  order_id: number;
  data: Record<string, any>;
  is_deleted: boolean;
}

export interface TableRowCreate {
  table_id: string;
  order_id?: number;
  data?: Record<string, any>;
}

export interface TableFullData {
  table: Table;
  columns: TableColumn[];
  rows: TableRow[];
}

export type TableAction = 
  | { type: 'UPDATE_TABLE', tableId: string, oldData: Partial<Table>, newData: Partial<Table> }
  | { type: 'UPDATE_CELL', rowId: string, columnField: string, oldValue: any, newValue: any }
  | { type: 'BULK_UPDATE_ROWS', tableId: string, updates: { id: string, data?: Record<string, any>, oldData?: Record<string, any>, order_id?: number, oldOrder?: number }[] }
  | { type: 'UPDATE_COLUMN', columnId: string, oldData: Partial<TableColumn>, newData: Partial<TableColumn> }
  | { type: 'UPDATE_ROW', rowId: string, oldData: Partial<TableRow>, newData: Partial<TableRow> }
  | { type: 'REORDER_ROWS', tableId: string, oldRows: TableRow[], newRows: TableRow[] }
  | { type: 'SOFT_DELETE_ROW', rowId: string }
  | { type: 'RESTORE_ROW', rowId: string }
  | { type: 'SOFT_DELETE_TABLE', tableId: string }
  | { type: 'RESTORE_TABLE', tableId: string }
  | { type: 'SOFT_DELETE_COLUMN', columnId: string }
  | { type: 'RESTORE_COLUMN', columnId: string };
