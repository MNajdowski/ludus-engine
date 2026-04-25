import React, { useState, useRef, useEffect, useMemo } from "react";
import useProjectStore from "../../../store/useProject";
import { Folder as FolderModel } from "../../../models";
import { ChevronRight, ChevronDown, Folder as FolderIcon } from "lucide-react";
import styles from "./FolderListElement.module.css";
import FileListElement from "../FileListElement/FileListElement";
import { useCreateFile, useCreateFolder, useUpdateFolder, useDeleteFolder } from "../../../api/hooks/domain";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import Input from "../../../components/Input/Input";
import useUIStore from "../../../store/useUI";
import { useLongPress } from "../../../hooks/useLongPress";

interface FolderListElementProps {
  folder: FolderModel;
  level?: number;
  isInitialRename?: boolean;
}

const FolderListElement: React.FC<FolderListElementProps> = ({ 
  folder, 
  level = 0,
  isInitialRename = false 
}) => {
  const { 
    folders, 
    files, 
    addFolder, 
    addFile, 
    updateFolder, 
    newlyCreatedId, 
    setNewlyCreatedId, 
    openContextMenu, 
    deleteFolder, 
    activeTab,
    isDragging: isGlobalDragging
  } = useProjectStore();
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(isInitialRename);
  const [tempName, setTempName] = useState(folder.name);

  const { post: createFile } = useCreateFile();
  const { post: createFolder } = useCreateFolder();
  const { patch: patchFolder } = useUpdateFolder();
  const { remove: removeFolder } = useDeleteFolder();
  const { showConfirm } = useUIStore();
  const inputRef = useRef<HTMLInputElement>(null);

  const onLongPress = (e: any) => {
    if (isDragging || isGlobalDragging) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    openContextMenu(x, y, contextMenuOptions);
  };

  const handleItemClick = () => {
    // Toggling is now handled explicitly by handleToggle on specific elements
  };

  const longPressProps = useLongPress(onLongPress, handleItemClick);

  const { 
    attributes, 
    listeners, 
    setNodeRef: setDraggableRef, 
    transform, 
    isDragging 
  } = useDraggable({
    id: `folder-${folder.id}`,
    data: {
      type: 'folder',
      folder: folder
    },
    disabled: isEditing
  });

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `drop-folder-${folder.id}`,
    data: {
      type: 'folder',
      folder: folder
    }
  });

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

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleRename = async () => {
    if (tempName.trim() && tempName !== folder.name) {
      const updated = await patchFolder(folder.id, { name: tempName });
      if (updated) {
        updateFolder(updated);
      }
    } else {
      setTempName(folder.name);
    }
    setIsEditing(false);
    if (folder.id === newlyCreatedId) {
      setNewlyCreatedId(null);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDragging || isGlobalDragging) return;
    openContextMenu(e.clientX, e.clientY, contextMenuOptions);
  };

  const handleCreateDashboard = async () => {
    const newFile = await createFile({ name: "New Dashboard", resource_type: "dashboard", folder_id: folder.id });
    if (newFile) {
      addFile(newFile);
      setNewlyCreatedId(newFile.id);
      setIsOpen(true);
    }
  };

  const handleCreateSubFolder = async () => {
    const newSubFolder = await createFolder({ name: "New Folder", parent_id: folder.id });
    if (newSubFolder) {
      addFolder(newSubFolder);
      setNewlyCreatedId(newSubFolder.id);
      setIsOpen(true);
    }
  };

  const handleDelete = () => {
    showConfirm(
      "Delete Folder",
      `Are you sure you want to delete "${folder.name}" and all its content? This action cannot be undone.`,
      async () => {
        const success = await removeFolder(folder.id);
        if (success) {
          deleteFolder(folder.id);
        }
      },
      "danger",
      "Delete"
    );
  };

  const contextMenuOptions = [
    { label: "New Dashboard", action: handleCreateDashboard },
    { label: "New Folder", action: handleCreateSubFolder },
    { label: "Rename", action: () => setIsEditing(true) },
    { label: "Delete", action: handleDelete, variant: "danger" as const },
  ];

  const subFolders = folders.filter((f) => f.parent_id === folder.id);
  const folderFiles = files.filter((f) => f.folder_id === folder.id);

  const isPathToActive = useMemo(() => {
    if (!activeTab) return false;
    
    const activeFile = files.find(f => f.id === activeTab.id);
    if (!activeFile) return false;
    
    let currentFolderId: string | null = activeFile.folder_id;
    while (currentFolderId) {
      if (currentFolderId === folder.id) return true;
      const parent = folders.find(f => f.id === currentFolderId);
      currentFolderId = parent?.parent_id || null;
    }
    
    return false;
  }, [folder.id, activeTab, files, folders]);

  return (
    <div onContextMenu={handleContextMenu} ref={setDraggableRef} style={dndStyle} {...listeners} {...attributes} {...longPressProps}>
      <div 
        ref={setDroppableRef}
        className={`${styles.folderItem} ${isOver ? styles.dragOver : ""} ${isPathToActive ? styles.activePath : ""}`} 
        style={{ paddingLeft: `${level * 12 + 4}px` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.chevron} onClick={handleToggle}>
          {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </div>
        <FolderIcon size={14} className={styles.icon} />
        {isEditing ? (
          <Input
            ref={inputRef}
            variant="ghost"
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onBlur={handleRename}
            onEnter={handleRename}
            onEscape={() => { setTempName(folder.name); setIsEditing(false); }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className={styles.folderName} onClick={handleToggle}>{folder.name}</span>
        )}
      </div>

      {isOpen && (
        <div className={styles.children} onClick={(e) => e.stopPropagation()}>
          {subFolders.map((sub) => (
            <FolderListElement 
              key={sub.id} 
              folder={sub} 
              level={level + 1} 
              isInitialRename={sub.id === newlyCreatedId}
            />
          ))}
          {folderFiles.map((file) => (
            <FileListElement 
              key={file.id} 
              file={file} 
              level={level + 1} 
              isInitialRename={file.id === newlyCreatedId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FolderListElement;
