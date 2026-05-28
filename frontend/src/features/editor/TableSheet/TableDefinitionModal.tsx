import React, { useState, useEffect } from "react";
import Modal from "../../../components/Modal/Modal";
import { Stack } from "../../../components/Layout/Layout";
import Input from "../../../components/Input/Input";
import Button from "../../../components/Button/Button";
import IconButton from "../../../components/IconButton/IconButton";
import { Plus, Trash2, ChevronRight, ChevronDown, GripVertical } from "lucide-react";
import { 
    DndContext, 
    closestCenter, 
    KeyboardSensor, 
    PointerSensor, 
    useSensor, 
    useSensors,
    DragEndEvent
} from "@dnd-kit/core";
import { 
    arrayMove, 
    SortableContext, 
    sortableKeyboardCoordinates, 
    verticalListSortingStrategy,
    useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ColumnDefinition } from "../../../api/hooks/domain";
import styles from "./TableDefinitionModal.module.css";
import { Table, TableColumn } from "../../../models";
import useProjectStore from "../../../store/useProject";

interface TableDefinitionModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: "create" | "edit";
    initialData?: {
        table: Table;
        columns: TableColumn[];
    };
    onSave: (name: string, columns: ColumnDefinition[]) => void;
}

interface ColumnDefWithId extends ColumnDefinition {
    id: string; // Temporary ID for DnD or existing DB ID
    children: ColumnDefWithId[];
    isExpanded?: boolean;
    isExisting?: boolean; // If it's already in DB
}

const SortableColumnItem: React.FC<{
    column: ColumnDefWithId;
    allTables: Table[];
    allColumns: TableColumn[];
    onUpdate: (id: string, updates: Partial<ColumnDefWithId>) => void;
    onDelete: (id: string) => void;
    onAddChild: (id: string) => void;
}> = ({ column, allTables, allColumns, onUpdate, onDelete, onAddChild }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: column.id });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} className={styles.columnItemContainer}>
            <div className={styles.columnItemHeader}>
                <div className={styles.dragHandle} {...attributes} {...listeners}>
                    <GripVertical size={14} />
                </div>
                
                <button 
                    className={styles.expandBtn}
                    onClick={() => onUpdate(column.id, { isExpanded: !column.isExpanded })}
                >
                    {column.children.length > 0 ? (
                        column.isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                    ) : (
                        <div style={{ width: 14 }} />
                    )}
                </button>

                <input 
                    className={styles.columnNameInput}
                    value={column.text}
                    onChange={(e) => onUpdate(column.id, { text: e.target.value })}
                    placeholder="Column name..."
                />

                <select 
                    className={styles.columnTypeSelect}
                    value={column.type}
                    onChange={(e) => onUpdate(column.id, { type: e.target.value })}
                >
                    <option value="string">String</option>
                    <option value="number">Number</option>
                    <option value="boolean">Boolean</option>
                    <option value="relation">Relation</option>
                </select>

                {column.type === "relation" && (
                    <div className={styles.relationSettings}>
                        <select
                            className={styles.relationSelect}
                            value={column.target_table_id || ""}
                            onChange={(e) => onUpdate(column.id, { target_table_id: e.target.value || null, target_column_id: null })}
                        >
                            <option value="">Target Table...</option>
                            {allTables.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                        {column.target_table_id && (
                            <select
                                className={styles.relationSelect}
                                value={column.target_column_id || ""}
                                onChange={(e) => onUpdate(column.id, { target_column_id: e.target.value || null })}
                            >
                                <option value="">Display Field...</option>
                                {allColumns
                                    .filter(c => c.table_id === column.target_table_id && !c.is_deleted)
                                    .map(c => (
                                        <option key={c.id} value={c.id}>{c.text}</option>
                                    ))}
                            </select>
                        )}
                    </div>
                )}

                <div className={styles.itemActions}>
                    <IconButton 
                        icon={<Plus size={14} />} 
                        onClick={() => onAddChild(column.id)} 
                        title="Add sub-column"
                    />
                    <IconButton 
                        icon={<Trash2 size={14} />} 
                        onClick={() => onDelete(column.id)} 
                        variant="danger" 
                        title="Delete column"
                    />
                </div>
            </div>

            {column.isExpanded && column.children.length > 0 && (
                <div className={styles.childrenContainer}>
                    <ColumnList 
                        columns={column.children} 
                        allTables={allTables}
                        allColumns={allColumns}
                        setColumns={(newChildren) => onUpdate(column.id, { children: newChildren as ColumnDefWithId[] })}
                        onDelete={onDelete}
                        onUpdate={onUpdate}
                        onAddChild={onAddChild}
                    />
                </div>
            )}
        </div>
    );
};

const ColumnList: React.FC<{
    columns: ColumnDefWithId[];
    allTables: Table[];
    allColumns: TableColumn[];
    setColumns: (cols: ColumnDefWithId[]) => void;
    onDelete: (id: string) => void;
    onUpdate: (id: string, updates: Partial<ColumnDefWithId>) => void;
    onAddChild: (id: string) => void;
}> = ({ columns, allTables, allColumns, setColumns, onDelete, onUpdate, onAddChild }) => {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = columns.findIndex((c) => c.id === active.id);
            const newIndex = columns.findIndex((c) => c.id === over.id);
            setColumns(arrayMove(columns, oldIndex, newIndex));
        }
    };

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={columns.map(c => c.id)} strategy={verticalListSortingStrategy}>
                <Stack gap={1}>
                    {columns.map(col => (
                        <SortableColumnItem 
                            key={col.id} 
                            column={col} 
                            allTables={allTables}
                            allColumns={allColumns}
                            onUpdate={onUpdate}
                            onDelete={onDelete}
                            onAddChild={onAddChild}
                        />
                    ))}
                </Stack>
            </SortableContext>
        </DndContext>
    );
};

const TableDefinitionModal: React.FC<TableDefinitionModalProps> = ({ isOpen, onClose, mode, initialData, onSave }) => {
    const { tables, columns: allColumns } = useProjectStore();
    const [name, setName] = useState(initialData?.table.name || "New Table");
    const [columns, setColumns] = useState<ColumnDefWithId[]>([]);

    useEffect(() => {
        if (mode === "edit" && initialData) {
            // Build the local tree from existing columns
            const buildTree = (parentId: string | null = null): ColumnDefWithId[] => {
                return initialData.columns
                    .filter(c => {
                        const pid = c.parent_id || null;
                        return pid === parentId;
                    })
                    .sort((a, b) => a.order_id - b.order_id)
                    .map(c => ({
                        id: c.id,
                        text: c.text,
                        type: c.type,
                        width: c.width,
                        target_table_id: c.target_table_id,
                        target_column_id: c.target_column_id,
                        isExisting: true,
                        isExpanded: true,
                        children: buildTree(c.id)
                    }));
            };
            setColumns(buildTree(null));
            setName(initialData.table.name);
        } else {
            setColumns([
                { id: Math.random().toString(), text: "Column 1", type: "string", width: 100, children: [] }
            ]);
            setName("New Table");
        }
    }, [mode, initialData, isOpen]);

    const findAndApply = (cols: ColumnDefWithId[], id: string, fn: (col: ColumnDefWithId) => ColumnDefWithId | null): ColumnDefWithId[] => {
        return cols.map(c => {
            if (c.id === id) {
                return fn(c) as ColumnDefWithId;
            }
            if (c.children.length > 0) {
                const nextChildren = findAndApply(c.children, id, fn).filter(Boolean) as ColumnDefWithId[];
                return { ...c, children: nextChildren };
            }
            return c;
        }).filter(Boolean) as ColumnDefWithId[];
    };

    const handleUpdate = (id: string, updates: Partial<ColumnDefWithId>) => {
        setColumns(prev => findAndApply(prev, id, (c) => ({ ...c, ...updates })));
    };

    const handleDelete = (id: string) => {
        setColumns(prev => {
            const recursiveDelete = (cols: ColumnDefWithId[]): ColumnDefWithId[] => {
                return cols.filter(c => c.id !== id).map(c => ({
                    ...c,
                    children: recursiveDelete(c.children)
                }));
            };
            return recursiveDelete(prev);
        });
    };

    const handleAddRootColumn = () => {
        setColumns([...columns, { 
            id: Math.random().toString(), 
            text: `Column ${columns.length + 1}`, 
            type: "string", 
            width: 100, 
            children: [] 
        }]);
    };

    const handleAddChild = (parentId: string) => {
        setColumns(prev => findAndApply(prev, parentId, (c) => ({
            ...c,
            isExpanded: true,
            children: [...c.children, {
                id: Math.random().toString(),
                text: "Sub Column",
                type: "string",
                width: 100,
                children: []
            }]
        })));
    };

    const handleSubmit = () => {
        const clean = (cols: ColumnDefWithId[]): ColumnDefinition[] => {
            return cols.map(({ id, text, type, width, target_table_id, target_column_id, children, isExisting }) => ({
                id: isExisting ? id : undefined,
                text, type, width,
                target_table_id,
                target_column_id,
                children: children.length > 0 ? clean(children) : []
            }));
        };
        onSave(name, clean(columns));
    };

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={mode === "create" ? "Create New Table" : `Manage Table: ${initialData?.table.name}`}
        >
            <Stack gap={6} className={styles.modalContent}>
                <Input 
                    label="Table Name" 
                    value={name} 
                    onChange={e => setName(e.target.value)}
                    autoFocus
                />

                <Stack gap={2}>
                    <div className={styles.sectionHeader}>
                        <span className={styles.sectionTitle}>Columns Structure</span>
                        <Button variant="ghost" size="sm" onClick={handleAddRootColumn}>
                            <Plus size={14} style={{ marginRight: 4 }} /> Add Root Column
                        </Button>
                    </div>

                    <div className={styles.columnsEditor}>
                        <ColumnList 
                            columns={columns} 
                            allTables={tables}
                            allColumns={allColumns}
                            setColumns={setColumns}
                            onDelete={handleDelete}
                            onUpdate={handleUpdate}
                            onAddChild={handleAddChild}
                        />
                    </div>
                </Stack>

                <Stack direction="horizontal" justify="end" gap={2}>
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSubmit}>{mode === "create" ? "Create Table" : "Save Changes"}</Button>
                </Stack>
            </Stack>
        </Modal>
    );
};

export default TableDefinitionModal;
