import React, { useState, useRef, useEffect } from "react";
import { useGetRow } from "../../api/hooks/domain";
import styles from "./DynamicTable.module.css";
import RelationSelect from "./RelationSelect";
import useProjectStore from "../../store/useProject";

interface RelationCellProps {
    targetRowId: string | null;
    targetTableId: string | null;
    targetColumnId: string | null;
    onSelect: (newRowId: string) => void;
}

const RelationCell: React.FC<RelationCellProps> = ({ targetRowId, targetTableId, targetColumnId, onSelect }) => {
    const { columns } = useProjectStore();
    const [isSelecting, setIsSelecting] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsSelecting(false);
            }
        };
        if (isSelecting) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isSelecting]);

    const handleSelect = (newId: string) => {
        onSelect(newId);
        setIsSelecting(false);
    };

    const { data: row, loading } = useGetRow(targetRowId);

    let content;
    if (!targetRowId) {
        content = <span className={styles.relationPillEmpty}>None</span>;
    } else if (loading) {
        content = <span className={styles.relationPillEmpty}>...</span>;
    } else {
        const targetColumn = columns.find(c => c.id === targetColumnId);
        const fieldName = targetColumn?.field || "name";
        const name = row?.data?.[fieldName] || "Untitled Row";
        
        content = (
            <div className={styles.relationPill} title={name}>
                {name}
            </div>
        );
    }

    return (
        <div 
            ref={containerRef} 
            className={styles.cellInput} 
            style={{ display: 'flex', alignItems: 'center', position: 'relative' }}
            onClick={(e) => {
                e.stopPropagation();
                setIsSelecting(!isSelecting);
            }}
        >
            {content}
            {isSelecting && targetTableId && (
                <RelationSelect 
                    tableId={targetTableId} 
                    targetColumnId={targetColumnId}
                    onSelect={handleSelect} 
                    onClose={() => setIsSelecting(false)}
                />
            )}
        </div>
    );
};

export default RelationCell;
