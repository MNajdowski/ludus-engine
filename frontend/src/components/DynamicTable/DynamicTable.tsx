import React, { useState, useEffect, useCallback } from "react";
import useProjectStore from "../../store/useProject";
import styles from "./DynamicTable.module.css";
import { 
    useUpdateRow, 
    useUpdateColumn, 
    useUpdateTable, 
    useDeleteTable, 
    useCreateRow, 
    useDeleteRow 
} from "../../api/hooks/domain";
import useUIStore from "../../store/useUI";
import Modal from "../Modal/Modal";
import { Stack } from "../Layout/Layout";
import Button from "../Button/Button";
import { Settings2, Trash2, Plus, MoreVertical } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { TableRow, TableColumn } from "../../models";

interface CellProps {
    rowId: string;
    columnField: string;
    value: any;
}

const Cell: React.FC<CellProps> = ({ rowId, columnField, value }) => {
    const { updateCell } = useProjectStore();
    const { patch: patchRow } = useUpdateRow();
    const [localValue, setLocalValue] = useState(value ?? "");

    useEffect(() => {
        setLocalValue(value ?? "");
    }, [value]);

    const handleBlur = async () => {
        if (localValue === value) return;
        updateCell(rowId, columnField, localValue);
        await patchRow(rowId, { data: { [columnField]: localValue } });
    };

    return (
        <input 
            className={styles.cellInput}
            value={localValue}
            onChange={e => setLocalValue(e.target.value)}
            onBlur={handleBlur}
        />
    );
};

interface ColumnHeaderProps {
    columnId: string;
    text: string;
    width: number;
    onResize: (id: string, newWidth: number) => void;
}

const ColumnHeader: React.FC<ColumnHeaderProps> = ({ columnId, text, width, onResize }) => {
    const [localWidth, setLocalWidth] = useState(width);

    useEffect(() => {
        setLocalWidth(width);
    }, [width]);

    const handleMouseDown = (e: React.MouseEvent) => {
        e.stopPropagation();
        const startX = e.clientX;
        const startWidth = localWidth;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const delta = moveEvent.clientX - startX;
            setLocalWidth(Math.max(50, startWidth + delta));
        };

        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            onResize(columnId, localWidth);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    return (
        <th 
            className={styles.th} 
            style={{ width: `${localWidth}px`, minWidth: `${localWidth}px`, maxWidth: `${localWidth}px` }}
        >
            {text}
            <div className={styles.resizer} onMouseDown={handleMouseDown} />
        </th>
    );
};

interface SortableRowProps {
  row: TableRow;
  columns: TableColumn[];
  onContextMenu: (e: React.MouseEvent, rowId: string) => void;
}

const SortableRow: React.FC<SortableRowProps> = ({ row, columns, onContextMenu }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <tr 
      ref={setNodeRef} 
      style={style} 
      className={isDragging ? styles.draggingRow : ""}
      onContextMenu={(e) => onContextMenu(e, row.id)}
    >
      <td 
        className={styles.rowHandleCell} 
        {...attributes} 
        {...listeners}
      >
        <div className={styles.rowDragIcon}>
          <MoreVertical size={12} />
        </div>
      </td>
      {columns.map((col) => (
        <td 
            key={`${row.id}-${col.id}`} 
            className={styles.td}
            style={{ width: `${col.width}px`, minWidth: `${col.width}px`, maxWidth: `${col.width}px` }}
        >
            <Cell 
                rowId={row.id}
                columnField={col.field}
                value={row.data[col.field]}
            />
        </td>
      ))}
    </tr>
  );
};

interface DynamicTableProps {
    tableId: string;
}

const DynamicTable: React.FC<DynamicTableProps> = ({ tableId }) => {
    const { 
        tables, columns, rows, 
        executeAction, updateTable, deleteTable, 
        addRow, deleteRow, reorderRows, openContextMenu 
    } = useProjectStore();

    const table = tables.find(t => t.id === tableId);
    const tableColumns = columns.filter(c => c.table_id === tableId && !c.is_deleted);
    const tableRows = rows.filter(r => r.table_id === tableId && !r.is_deleted);

    const { patch: patchColumn } = useUpdateColumn();
    const { patch: patchTable } = useUpdateTable();
    const { remove: removeTableApi } = useDeleteTable();
    const { post: createRowApi } = useCreateRow();
    const { remove: deleteRowApi } = useDeleteRow();
    
    const { showConfirm } = useUIStore();
    const [isSchemaModalOpen, setIsSchemaModalOpen] = useState(false);
    const [isEditingName, setIsEditingName] = useState(false);
    const [tempName, setTempName] = useState(table?.name || "");

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    useEffect(() => {
        if (table) setTempName(table.name);
    }, [table]);

    const handleRename = async () => {
        if (!table || !tempName.trim() || tempName === table.name) {
            setIsEditingName(false);
            return;
        }
        updateTable(tableId, { name: tempName });
        await patchTable(tableId, { name: tempName });
        setIsEditingName(false);
    };

    const handleDeleteTable = () => {
        showConfirm(
            "Delete Table",
            `Are you sure you want to delete "${table?.name}"?`,
            async () => {
                deleteTable(tableId);
                await removeTableApi(tableId);
                setIsSchemaModalOpen(false);
            },
            "danger",
            "Delete"
        );
    };

    const handleAddRow = async () => {
        if (!table) return;
        const newRow = await createRowApi({
            table_id: tableId,
            order_id: tableRows.length,
            data: {}
        });
        if (newRow) {
            addRow(newRow);
        }
    };

    const handleRowContextMenu = (e: React.MouseEvent, rowId: string) => {
        e.preventDefault();
        e.stopPropagation();
        openContextMenu(e.clientX, e.clientY, [
            { 
                label: "Delete Row", 
                variant: "danger", 
                action: async () => {
                    deleteRow(rowId);
                    await deleteRowApi(rowId);
                } 
            }
        ]);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = tableRows.findIndex((r) => r.id === active.id);
            const newIndex = tableRows.findIndex((r) => r.id === over.id);
            
            const reorderedRows = arrayMove(tableRows, oldIndex, newIndex);
            
            executeAction({
                type: 'REORDER_ROWS',
                tableId,
                oldRows: tableRows,
                newRows: reorderedRows
            });

            // In future, persist order to backend via bulk patch
        }
    };

    const handleResizeColumn = useCallback((columnId: string, newWidth: number) => {
        const column = columns.find(c => c.id === columnId);
        if (!column) return;
        
        executeAction({
            type: 'UPDATE_COLUMN',
            columnId,
            oldData: { width: column.width },
            newData: { width: newWidth }
        });
        
        patchColumn(columnId, { width: newWidth });
    }, [columns, executeAction, patchColumn]);

    if (!table) return null;

    return (
        <div className={styles.tableWrapper}>
            <div className={styles.tableHeader}>
                {isEditingName ? (
                    <input 
                        className={styles.tableNameInput}
                        value={tempName}
                        onChange={e => setTempName(e.target.value)}
                        onBlur={handleRename}
                        onKeyDown={e => e.key === 'Enter' && handleRename()}
                        autoFocus
                    />
                ) : (
                    <span className={styles.tableName} onDoubleClick={() => setIsEditingName(true)}>
                        {table.name}
                    </span>
                )}
                <div className={styles.headerActions}>
                    <button className={styles.iconBtn} onClick={handleAddRow} title="Add Row">
                        <Plus size={14} />
                    </button>
                    <button className={styles.iconBtn} onClick={() => setIsSchemaModalOpen(true)} title="Settings">
                        <Settings2 size={14} />
                    </button>
                </div>
            </div>

            <div className={styles.tableContainer}>
                <DndContext 
                    sensors={sensors} 
                    collisionDetection={closestCenter} 
                    onDragEnd={handleDragEnd}
                >
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th className={styles.rowHandleHeader}></th>
                                {tableColumns.map(col => (
                                    <ColumnHeader 
                                        key={col.id}
                                        columnId={col.id}
                                        text={col.text}
                                        width={col.width}
                                        onResize={handleResizeColumn}
                                    />
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <SortableContext 
                                items={tableRows.map(r => r.id)} 
                                strategy={verticalListSortingStrategy}
                            >
                                {tableRows.map(row => (
                                    <SortableRow 
                                        key={row.id} 
                                        row={row} 
                                        columns={tableColumns} 
                                        onContextMenu={handleRowContextMenu}
                                    />
                                ))}
                            </SortableContext>
                        </tbody>
                    </table>
                </DndContext>
            </div>

            {isSchemaModalOpen && (
                <Modal 
                    isOpen={isSchemaModalOpen} 
                    onClose={() => setIsSchemaModalOpen(false)}
                    title={`Manage Schema: ${table.name}`}
                >
                    <Stack gap={4}>
                        {tableColumns.map(col => (
                            <div key={col.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span>{col.text} ({col.type})</span>
                                <Button variant="danger" size="sm" onClick={() => console.log("Hard delete col")}>
                                    <Trash2 size={14} />
                                </Button>
                            </div>
                        ))}
                        
                        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-4)', marginTop: 'var(--space-2)' }}>
                            <Button 
                                variant="danger" 
                                onClick={handleDeleteTable}
                                style={{ width: '100%' }}
                            >
                                <Trash2 size={14} style={{ marginRight: 'var(--space-2)' }} />
                                Delete Entire Table
                            </Button>
                        </div>
                        <Button onClick={() => setIsSchemaModalOpen(false)}>Close</Button>
                    </Stack>
                </Modal>
            )}
        </div>
    );
};

export default DynamicTable;
