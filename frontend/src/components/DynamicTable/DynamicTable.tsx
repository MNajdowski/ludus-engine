import React, { useState, useEffect, useCallback, useMemo } from "react";
import useProjectStore from "../../store/useProject";
import styles from "./DynamicTable.module.css";
import { 
    useUpdateRow, 
    useUpdateColumn, 
    useUpdateTable, 
    useDeleteTable, 
    useCreateRow, 
    useDeleteRow,
    useBulkUpdateRows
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
import RelationCell from "./RelationCell";

interface ColumnNode extends TableColumn {
    children: ColumnNode[];
    depth: number;
    colSpan: number;
    rowSpan: number;
}

const buildColumnTree = (columns: TableColumn[]): { tree: ColumnNode[], maxDepth: number, leafColumns: TableColumn[] } => {
    const colMap = new Map<string, ColumnNode>();
    columns.forEach(col => colMap.set(col.id, { ...col, children: [], depth: 0, colSpan: 1, rowSpan: 1 }));

    const roots: ColumnNode[] = [];
    columns.forEach(col => {
        const node = colMap.get(col.id)!;
        if (col.parent_id && colMap.has(col.parent_id)) {
            colMap.get(col.parent_id)!.children.push(node);
        } else {
            roots.push(node);
        }
    });

    let maxDepth = 0;
    const calculateDepth = (node: ColumnNode, currentDepth: number) => {
        node.depth = currentDepth;
        maxDepth = Math.max(maxDepth, currentDepth);
        node.children.forEach(child => calculateDepth(child, currentDepth + 1));
    };
    roots.forEach(root => calculateDepth(root, 0));

    const calculateSpans = (node: ColumnNode): number => {
        if (node.children.length === 0) {
            node.colSpan = 1;
            return 1;
        }
        const totalColSpan = node.children.reduce((sum, child) => sum + calculateSpans(child), 0);
        node.colSpan = totalColSpan;
        return totalColSpan;
    };
    roots.forEach(root => calculateSpans(root));

    const leafColumns: TableColumn[] = [];
    const collectLeaves = (nodes: ColumnNode[]) => {
        // Sort by order_id at each level
        nodes.sort((a, b) => a.order_id - b.order_id);
        nodes.forEach(node => {
            if (node.children.length === 0) {
                node.rowSpan = (maxDepth - node.depth) + 1;
                leafColumns.push(node);
            } else {
                node.rowSpan = 1;
                collectLeaves(node.children);
            }
        });
    };
    collectLeaves(roots);

    return { tree: roots, maxDepth: maxDepth + 1, leafColumns };
};

interface CellProps {
    rowId: string;
    columnField: string;
    columnType: string;
    targetTableId: string | null;
    value: any;
}

const Cell: React.FC<CellProps> = ({ rowId, columnField, columnType, targetTableId, value }) => {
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

    const handleBlurWithValue = async (newValue: any) => {
        updateCell(rowId, columnField, newValue);
        await patchRow(rowId, { data: { [columnField]: newValue } });
    };

    if (columnType === "relation") {
        return <RelationCell 
            targetRowId={value} 
            targetTableId={targetTableId} 
            onSelect={(newId) => handleBlurWithValue(newId)} 
        />;
    }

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
    column: ColumnNode;
    onResize: (id: string, newWidth: number) => void;
    onResizing: (width: number) => void;
}

const ColumnHeader: React.FC<ColumnHeaderProps> = ({ column, onResize, onResizing }) => {
    const isLeaf = column.children.length === 0;
    const [localWidth, setLocalWidth] = useState(column.width);

    useEffect(() => {
        setLocalWidth(column.width);
    }, [column.width]);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!isLeaf) return;
        e.stopPropagation();
        const startX = e.clientX;
        const startWidth = localWidth;
        let currentWidth = startWidth;

        const handleMouseMove = (moveEvent: MouseEvent) => {
            const delta = moveEvent.clientX - startX;
            currentWidth = Math.max(50, startWidth + delta);
            setLocalWidth(currentWidth);
            onResizing(currentWidth);
        };

        const handleMouseUp = () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            onResize(column.id, currentWidth);
            onResizing(-1);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    };

    // Calculate width for parents as sum of leaf children widths
    const getWidth = (node: ColumnNode): number => {
        if (node.children.length === 0) return node.width;
        return node.children.reduce((sum, child) => sum + getWidth(child), 0);
    };

    const displayWidth = isLeaf ? localWidth : getWidth(column);

    return (
        <th 
            className={styles.th} 
            colSpan={column.colSpan}
            rowSpan={column.rowSpan}
            style={{ 
                width: `${displayWidth}px`, 
                minWidth: `${displayWidth}px`, 
                maxWidth: `${displayWidth}px` 
            }}
        >
            {column.text}
            {isLeaf && <div className={styles.resizer} onMouseDown={handleMouseDown} />}
        </th>
    );
};

interface SortableRowProps {
  row: TableRow;
  leafColumns: TableColumn[];
  resizingColumn: { id: string, width: number } | null;
  onContextMenu: (e: React.MouseEvent, rowId: string) => void;
}

const SortableRow: React.FC<SortableRowProps> = ({ row, leafColumns, resizingColumn, onContextMenu }) => {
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
      {leafColumns.map((col) => {
        const isResizing = resizingColumn?.id === col.id;
        const width = isResizing ? resizingColumn.width : col.width;
        
        return (
            <td 
                key={`${row.id}-${col.id}`} 
                className={styles.td}
                style={{ width: `${width}px`, minWidth: `${width}px`, maxWidth: `${width}px` }}
            >
                <Cell 
                    rowId={row.id}
                    columnField={col.field}
                    columnType={col.type}
                    targetTableId={col.target_table_id}
                    value={row.data[col.field]}
                />
            </td>
        );
      })}
    </tr>
  );
};

interface DynamicTableProps {
    tableId: string;
    onEditSchema?: () => void;
}

const DynamicTable: React.FC<DynamicTableProps> = ({ tableId, onEditSchema }) => {
    const { 
        tables, columns, rows, 
        executeAction, updateTable, deleteTable, 
        addRow, deleteRow, reorderRows, openContextMenu 
    } = useProjectStore();

    const table = tables.find(t => t.id === tableId);
    const tableColumns = columns.filter(c => c.table_id === tableId && !c.is_deleted);
    const tableRows = rows.filter(r => r.table_id === tableId && !r.is_deleted);

    const { tree, maxDepth, leafColumns } = useMemo(() => buildColumnTree(tableColumns), [tableColumns]);

    const { patch: patchColumn } = useUpdateColumn();
    const { patch: patchTable } = useUpdateTable();
    const { remove: removeTableApi } = useDeleteTable();
    const { post: createRowApi } = useCreateRow();
    const { remove: deleteRowApi } = useDeleteRow();
    const { patch: patchRows } = useBulkUpdateRows(tableId);
    
    const { showConfirm } = useUIStore();
    const [isEditingName, setIsEditingName] = useState(false);
    const [tempName, setTempName] = useState(table?.name || "");

    const [resizingColumn, setResizingColumn] = useState<{ id: string, width: number } | null>(null);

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

            // Persist order to backend
            const updates = reorderedRows.map((row, index) => ({
                id: row.id,
                order_id: index
            }));
            patchRows(updates);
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
                    <button className={styles.iconBtn} onClick={onEditSchema} title="Settings">
                        <Settings2 size={14} />
                    </button>
                </div>
            </div>

            <div className={styles.tableContainer}>
                <DndContext 
                    sensors={sensors} 
                    collisionDetection={closestCenter} 
                    onDragEnd={handleDragEnd}
                    autoScroll={false}
                >
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th className={styles.rowHandleHeader} rowSpan={maxDepth}></th>
                                {tree.map(col => (
                                    <ColumnHeader 
                                        key={col.id}
                                        column={col}
                                        onResize={handleResizeColumn}
                                        onResizing={(w) => setResizingColumn(w === -1 ? null : { id: col.id, width: w })}
                                    />
                                ))}
                            </tr>
                            {Array.from({ length: maxDepth - 1 }).map((_, i) => (
                                <tr key={`header-row-${i + 1}`}>
                                    {/* Sub-columns for level i + 1 */}
                                    {(() => {
                                        const levelNodes: ColumnNode[] = [];
                                        const collectNodesAtLevel = (nodes: ColumnNode[], targetLevel: number, currentLevel: number) => {
                                            nodes.forEach(node => {
                                                if (currentLevel === targetLevel) {
                                                    levelNodes.push(node);
                                                } else if (node.children.length > 0) {
                                                    collectNodesAtLevel(node.children, targetLevel, currentLevel + 1);
                                                }
                                            });
                                        };
                                        collectNodesAtLevel(tree, i + 1, 0);
                                        return levelNodes.map(col => (
                                            <ColumnHeader 
                                                key={col.id}
                                                column={col}
                                                onResize={handleResizeColumn}
                                                onResizing={(w) => setResizingColumn(w === -1 ? null : { id: col.id, width: w })}
                                            />
                                        ));
                                    })()}
                                </tr>
                            ))}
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
                                        leafColumns={leafColumns} 
                                        resizingColumn={resizingColumn}
                                        onContextMenu={handleRowContextMenu}
                                    />
                                ))}
                            </SortableContext>
                        </tbody>
                    </table>
                </DndContext>
            </div>
        </div>
    );
};

export default DynamicTable;
