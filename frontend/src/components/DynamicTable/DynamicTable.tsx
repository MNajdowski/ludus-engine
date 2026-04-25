import { Table } from "../../features/editor/TableSheet/TableSheet";

interface DynamicTable {
  table: Table;
}

const DynamicTable: React.FC<DynamicTable> = ({ table }) => {
  return (
    <div
      style={{
        border: "1px solid white",
        position: "absolute",
        top: table.origin.y,
        left: table.origin.x,
      }}
    >
      <table>
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th>{column.text}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr>
              {row.cells.map((cell) => (
                <td>{cell.value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DynamicTable;
