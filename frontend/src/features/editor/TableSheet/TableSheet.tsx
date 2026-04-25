import React, { useState, useEffect, useCallback } from "react";
import DynamicTable from "../../../components/DynamicTable/DynamicTable";
import useProjectStore from "../../../store/useProject";
import { useTables, useCreateTable } from "../../../api/hooks/domain";
import styles from "./TableSheet.module.css";
import Modal from "../../../components/Modal/Modal";
import { Stack } from "../../../components/Layout/Layout";
import Input from "../../../components/Input/Input";
import Button from "../../../components/Button/Button";

interface TableSheetProps {
  entityId: string;
}

const TableSheet: React.FC<TableSheetProps> = ({ entityId }) => {
  const { 
    tables, 
    setTableData, 
    addTable,
    openContextMenu, 
    closeContextMenu,
    undo,
    redo
  } = useProjectStore();
  
  const { data: remoteTables, loading } = useTables(entityId);
  const { post: createTableApi } = useCreateTable();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTableName, setNewTableName] = useState("New Table");
  const [colCount, setColCount] = useState(3);

  // Sync with store
  useEffect(() => {
    if (remoteTables) {
      remoteTables.forEach(t => setTableData(t.table.id, t));
    }
  }, [remoteTables, setTableData]);

  // Keyboard shortcuts for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    openContextMenu(e.clientX, e.clientY, [
      { label: "New Table", action: () => setIsModalOpen(true) }
    ]);
  }, [openContextMenu]);

  const handleCreateTable = async () => {
    const newTableData = await createTableApi({
      name: newTableName,
      file_id: entityId,
      origin_x: 0,
      origin_y: 0,
      column_count: colCount
    });
    
    if (newTableData) {
      addTable(newTableData.table, newTableData.columns, newTableData.rows);
      setIsModalOpen(false);
    }
  };

  if (loading) return <div className={styles.container}>Loading tables...</div>;

  return (
    <div 
        className={styles.container} 
        onContextMenu={handleContextMenu}
        onClick={closeContextMenu}
    >
        {tables.filter(t => t.file_id === entityId && !t.is_deleted).map((table) => (
            <DynamicTable key={table.id} tableId={table.id} />
        ))}

        {isModalOpen && (
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Table">
                <Stack gap={4}>
                    <Input 
                        label="Table Name" 
                        value={newTableName} 
                        onChange={e => setNewTableName(e.target.value)} 
                    />
                    <Input 
                        label="Columns" 
                        type="number" 
                        value={colCount.toString()} 
                        onChange={e => setColCount(parseInt(e.target.value))} 
                    />
                    <Stack direction="horizontal" justify="end" gap={2}>
                        <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateTable}>Create</Button>
                    </Stack>
                </Stack>
            </Modal>
        )}
    </div>
  );
};

export default TableSheet;
