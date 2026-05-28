import React, { useState, useEffect, useCallback, useMemo } from "react";
import ReactFlow, { 
  Background, 
  Controls, 
  useNodesState, 
  Node,
  XYPosition,
  Viewport
} from "reactflow";
import "reactflow/dist/style.css";

import DynamicTable from "../../../components/DynamicTable/DynamicTable";
import useProjectStore from "../../../store/useProject";
import { useTables, useCreateTable, useUpdateTable, useUpdateFile, ColumnDefinition } from "../../../api/hooks/domain";
import styles from "./TableSheet.module.css";
import TableDefinitionModal from "./TableDefinitionModal";

interface TableSheetProps {
  entityId: string;
}

const TableNode = ({ data }: { data: { tableId: string, onEdit: (id: string) => void } }) => {
  return (
    <div style={{ cursor: 'default' }}>
      <DynamicTable tableId={data.tableId} onEditSchema={() => data.onEdit(data.tableId)} />
    </div>
  );
};

const nodeTypes = {
  table: TableNode,
};

const TableSheet: React.FC<TableSheetProps> = ({ entityId }) => {
  const {
    files,
    tables,
    columns,
    setTableData,
    addTable,
    executeAction,
    openContextMenu,
    closeContextMenu,
    undo,
    redo,
    updateFile
  } = useProjectStore();

  const file = useMemo(() => files.find(f => f.id === entityId), [files, entityId]);
  const { data: remoteTables, loading } = useTables(entityId);
  const { post: createTableApi } = useCreateTable();
  const { patch: patchTableApi } = useUpdateTable();
  const { patch: patchFileApi } = useUpdateFile();

  const [modalState, setModalState] = useState<{ isOpen: boolean, mode: "create" | "edit", tableId?: string }>({ 
    isOpen: false, 
    mode: "create" 
  });

  // Filter tables for this sheet
  const sheetTables = useMemo(() => 
    tables.filter(t => t.file_id === entityId && !t.is_deleted),
    [tables, entityId]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState([]);

  // Sync with store
  useEffect(() => {
    if (remoteTables) {
      remoteTables.forEach((t) => setTableData(t.table.id, t));
    }
  }, [remoteTables, setTableData]);

  const handleEditTable = useCallback((id: string) => {
    setModalState({ isOpen: true, mode: "edit", tableId: id });
  }, []);

  // Sync sheetTables to nodes
  useEffect(() => {
    setNodes((nds) => {
      const nodeMap = new Map(nds.map(n => [n.id, n]));
      
      return sheetTables.map(table => {
        const existingNode = nodeMap.get(table.id);
        if (existingNode) {
          return {
            ...existingNode,
            position: { x: table.origin.x, y: table.origin.y },
            data: { tableId: table.id, onEdit: handleEditTable }
          };
        }
        return {
          id: table.id,
          type: "table",
          position: { x: table.origin.x, y: table.origin.y },
          data: { tableId: table.id, onEdit: handleEditTable },
          dragHandle: '[class*="tableHeader"]', 
        };
      });
    });
  }, [sheetTables, setNodes, handleEditTable]);

  // Keyboard shortcuts for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  const onNodeDragStop = useCallback((_: any, node: Node) => {
    const table = tables.find(t => t.id === node.id);
    if (!table) return;

    const oldPos = table.origin;
    const newPos = node.position;

    if (Math.abs(oldPos.x - newPos.x) < 1 && Math.abs(oldPos.y - newPos.y) < 1) return;

    executeAction({
      type: 'UPDATE_TABLE',
      tableId: table.id,
      oldData: { origin: { ...oldPos } },
      newData: { origin: { ...newPos } }
    });

    patchTableApi(table.id, { origin: newPos });
  }, [tables, executeAction, patchTableApi]);

  const onMoveEnd = useCallback((_: any, viewport: Viewport) => {
    if (!file) return;
    const newUiMetadata = { ...file.ui_metadata, viewport };
    updateFile({ ...file, ui_metadata: newUiMetadata });
    patchFileApi(file.id, { ui_metadata: newUiMetadata });
  }, [file, updateFile, patchFileApi]);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      openContextMenu(e.clientX, e.clientY, [
        { label: "New Table", action: () => setModalState({ isOpen: true, mode: "create" }) },
      ]);
    },
    [openContextMenu],
  );

  const handleCreateTable = async (name: string, columns: ColumnDefinition[]) => {
    const newTableData = await createTableApi({
      name,
      file_id: entityId,
      origin_x: 0,
      origin_y: 0,
      columns: columns,
    });

    if (newTableData) {
      addTable(newTableData.table, newTableData.columns, newTableData.rows);
      setModalState({ isOpen: false, mode: "create" });
    }
  };

  const handleUpdateTableDefinition = async (name: string, newCols: ColumnDefinition[]) => {
    if (!modalState.tableId) return;
    
    const updatedTable = await patchTableApi(modalState.tableId, { 
      name, 
      columns: newCols 
    });

    if (updatedTable) {
        // Surgically refetch table data
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/tables/${modalState.tableId}/data`);
        const freshData = await response.json();
        if (freshData) {
            setTableData(modalState.tableId, freshData);
        }
        setModalState({ isOpen: false, mode: "create" });
    }
  };

  if (loading) return <div className={styles.container}>Loading tables...</div>;

  const initialViewport = file?.ui_metadata?.viewport;

  return (
    <div 
      className={styles.container} 
      onContextMenu={handleContextMenu} 
      onClick={closeContextMenu}
    >
      <ReactFlow
        nodes={nodes}
        onNodesChange={onNodesChange}
        onNodeDragStop={onNodeDragStop}
        onMoveEnd={onMoveEnd}
        defaultViewport={initialViewport}
        nodeTypes={nodeTypes}
        deleteKeyCode={null}
        minZoom={0.1}
      >
        <Background />
        <Controls />
      </ReactFlow>

      {modalState.isOpen && (
        <TableDefinitionModal 
            isOpen={modalState.isOpen}
            mode={modalState.mode}
            initialData={modalState.tableId ? {
                table: tables.find(t => t.id === modalState.tableId)!,
                columns: columns.filter(c => c.table_id === modalState.tableId)
            } : undefined}
            onClose={() => setModalState({ isOpen: false, mode: "create" })}
            onSave={modalState.mode === "create" ? handleCreateTable : handleUpdateTableDefinition}
        />
      )}
    </div>
  );
};

export default TableSheet;
