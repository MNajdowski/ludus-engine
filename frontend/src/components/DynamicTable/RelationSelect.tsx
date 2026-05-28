import React, { useState } from "react";
import { useSearchRows } from "../../api/hooks/domain";
import styles from "./DynamicTable.module.css";
import useProjectStore from "../../store/useProject";

interface RelationSelectProps {
    tableId: string;
    targetColumnId: string | null;
    onSelect: (rowId: string) => void;
    onClose?: () => void;
}

const RelationSelect: React.FC<RelationSelectProps> = ({ tableId, targetColumnId, onSelect, onClose }) => {
    const { columns } = useProjectStore();
    const [query, setQuery] = useState("");
    const { data: results, loading } = useSearchRows(tableId, query);

    const targetColumn = columns.find(c => c.id === targetColumnId);
    const fieldName = targetColumn?.field || "name";

    return (
        <div className={styles.relationSelectContainer} onClick={e => e.stopPropagation()}>
            <input 
                className={styles.searchInput}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search row..."
                autoFocus
            />
            <div className={styles.searchResults}>
                {loading && <div className={styles.searchResultItem}>Loading...</div>}
                {!loading && results?.map(row => (
                    <div 
                        key={row.id} 
                        className={styles.searchResultItem}
                        onClick={() => onSelect(row.id)}
                    >
                        {row.data?.[fieldName] || "Untitled Row"}
                    </div>
                ))}
                {!loading && query && results?.length === 0 && (
                    <div className={styles.searchResultItem}>No results</div>
                )}
            </div>
        </div>
    );
};

export default RelationSelect;
