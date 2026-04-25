import { CSSProperties } from "react";
import DynamicTable from "../../../components/DynamicTable/DynamicTable";
import { Point } from "../../../types";

interface Column {
  id: string;
  field: string;
  text: string;
  children: Column[];
}

interface Cell {
  id: string;
  row_id: string;
  column_id: string;
  value: any;
}

interface Row {
  id: string;
  order_id: number;
  cells: Cell[];
}

interface TableMetadata {
  color: CSSProperties["color"];
}

export interface Table {
  id: string;
  origin: Point;
  columns: Column[];
  rows: Row[];
  metadata: TableMetadata;
}

const TABLES: Table[] = [
  {
    id: "table1",
    origin: { x: 100, y: 100 },
    columns: [
      { id: "column-1-id", field: "column_1", text: "Column 1", children: [] },
      { id: "column-2-id", field: "column_2", text: "Column 2", children: [] },
    ],
    rows: [
      {
        id: "row-1-id",
        order_id: 1,
        cells: [
          {
            id: "cell-1-id",
            row_id: "row-1-id",
            column_id: "column-1-id",
            value: "Cell 11",
          },
          {
            id: "cell-2-id",
            row_id: "row-2-id",
            column_id: "column-2-id",
            value: "Cell 12",
          },
        ],
      },
      {
        id: "row-2-id",
        order_id: 2,
        cells: [
          {
            id: "cell-21-id",
            row_id: "row-1-id",
            column_id: "column-1-id",
            value: "Cell 21",
          },
          {
            id: "cell-2-id",
            row_id: "row-22-id",
            column_id: "column-2-id",
            value: "Cell 22",
          },
        ],
      },
    ],
    metadata: { color: "#fff" },
  },
  {
    id: "table2",
    origin: { x: 200, y: 200 },
    columns: [
      { id: "column-1-id", field: "column_1", text: "Column 1", children: [] },
      { id: "column-2-id", field: "column_2", text: "Column 2", children: [] },
    ],
    rows: [
      {
        id: "row-1-id",
        order_id: 1,
        cells: [
          {
            id: "cell-1-id",
            row_id: "row-1-id",
            column_id: "column-1-id",
            value: "Cell 11",
          },
          {
            id: "cell-2-id",
            row_id: "row-2-id",
            column_id: "column-2-id",
            value: "Cell 12",
          },
        ],
      },
      {
        id: "row-2-id",
        order_id: 2,
        cells: [
          {
            id: "cell-21-id",
            row_id: "row-1-id",
            column_id: "column-1-id",
            value: "Cell 21",
          },
          {
            id: "cell-2-id",
            row_id: "row-22-id",
            column_id: "column-2-id",
            value: "Cell 22",
          },
        ],
      },
    ],
    metadata: { color: "#fff" },
  },
];

interface TableSheetProps {
  entityId: string;
}

const TableSheet: React.FC<TableSheetProps> = ({ entityId }) => {
  return (
    <div>
      tables: {entityId}
      {TABLES.map((table) => (
        <DynamicTable table={table} />
      ))}
    </div>
  );
};

export default TableSheet;
