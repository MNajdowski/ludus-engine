import React, { useState, useRef, useEffect } from "react";
import useProjectStore from "../../../store/useProject";
import { File } from "../../../models";
import { FileText, LayoutDashboard, ScrollText, Library, Table } from "lucide-react";
import styles from "./FileListElement.module.css";
import { useUpdateFile, useDeleteFile } from "../../../api/hooks/domain";
import { useDraggable } from "@dnd-kit/core";
import Input from "../../../components/Input/Input";
import useUIStore from "../../../store/useUI";
import { useLongPress } from "../../../hooks/useLongPress";

interface FileListElementProps {
  file: File;
  level?: number;
  isInitialRename?: boolean;
}

const FileListElement: React.FC<FileListElementProps> = ({ 
  file, 
  level = 0,
  isInitialRename = false 
}) => {
  const { 
    openTab, 
    updateFile, 
    newlyCreatedId, 
    setNewlyCreatedId, 
    openContextMenu, 
    deleteFile, 
    activeTab,
    isDragging: isGlobalDragging
  } = useProjectStore();
  const [isEditing, setIsEditing] = useState(isInitialRename);
  const [tempName, setTempName] = useState(file.name);
  const { patch: patchFile } = useUpdateFile();
  const { remove: removeFile } = useDeleteFile();
  const { showConfirm } = useUIStore();
  const inputRef = useRef<HTMLInputElement>(null);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `file-${file.id}`,
    data: {
      type: 'file',
      file: file
    },
    disabled: isEditing
  });

  const onLongPress = (e: any) => {
    if (isDragging || isGlobalDragging) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    openContextMenu(x, y, contextMenuOptions);
  };

  const handleItemClick = () => {
    if (!isEditing) {
      openTab({ id: file.id, entity_ref: file });
    }
  };

  const longPressProps = useLongPress(onLongPress, handleItemClick);

  const dndStyle = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 1,
  } : undefined;

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleRename = async () => {
    if (tempName.trim() && tempName !== file.name) {
      const updated = await patchFile(file.id, { name: tempName });
      if (updated) {
        updateFile(updated);
      }
    } else {
      setTempName(file.name);
    }
    setIsEditing(false);
    if (file.id === newlyCreatedId) {
      setNewlyCreatedId(null);
    }
  };

  const onContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDragging || isGlobalDragging) return;
    openContextMenu(e.clientX, e.clientY, contextMenuOptions);
  };

  const handleDelete = () => {
    showConfirm(
      "Delete File",
      `Are you sure you want to delete "${file.name}"?`,
      async () => {
        const success = await removeFile(file.id);
        if (success) {
          deleteFile(file.id);
        }
      },
      "danger",
      "Delete"
    );
  };

  const contextMenuOptions = [
    { label: "Rename", action: () => setIsEditing(true) },
    { label: "Delete", action: handleDelete, variant: "danger" as const },
  ];

  const getIcon = () => {
    switch (file.resource_type) {
      case "dashboard":
        return <LayoutDashboard size={14} className={styles.icon} />;
      case "table_sheet":
        return <Table size={14} className={styles.icon} />;
      case "card_template":
        return <ScrollText size={14} className={styles.icon} />;
      case "cards_set":
        return <Library size={14} className={styles.icon} />;
      default:
        return <FileText size={14} className={styles.icon} />;
    }
  };

  const isActive = activeTab?.id === file.id;

  return (
    <div 
      onContextMenu={onContextMenu} 
      ref={setNodeRef} 
      style={dndStyle} 
      {...listeners} 
      {...attributes}
      {...longPressProps}
    >
      <div
        className={`${styles.fileItem} ${isActive ? styles.activeFile : ""}`}
        style={{ paddingLeft: `${level * 12 + 12}px` }}
      >
        {getIcon()}
        {isEditing ? (
          <Input
            ref={inputRef}
            variant="ghost"
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onBlur={handleRename}
            onEnter={handleRename}
            onEscape={() => { setTempName(file.name); setIsEditing(false); }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className={styles.fileName}>{file.name}</span>
        )}
      </div>
    </div>
  );
};

export default FileListElement;
