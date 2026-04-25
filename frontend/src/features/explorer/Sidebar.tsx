import React, { useState, useEffect, useCallback } from "react";
import styles from "./Sidebar.module.css";
import { OpenControllerProps } from "../../hooks/useOpenController";
import Button from "../../components/Button/Button";
import IconButton from "../../components/IconButton/IconButton";
import useProjectStore from "../../store/useProject";
import { useCreateFile, useCreateFolder } from "../../api/hooks/domain";
import { FolderPlus, Settings } from "lucide-react";
import {
  DndContext,
  DragEndEvent,
  useDroppable,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useUpdateFile, useUpdateFolder } from "../../api/hooks/domain";

interface ResizeHandleProps {
  isResizing: boolean;
  setIsResizing: (newValue: boolean) => void;
}

interface SidebarProps {
  controller: OpenControllerProps;
  children: React.ReactNode;
  onSettingsClick?: () => void;
}

const ResizeHandle: React.FC<ResizeHandleProps> = ({
  isResizing,
  setIsResizing,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onTouchStart={() => setIsResizing(true)}
      onTouchEnd={() => setIsResizing(false)}
      onPointerEnter={(e) => e.pointerType !== "touch" && setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      className={`${styles.resizeHandle} ${isResizing ? styles.resizing : ""} ${
        isHovered ? styles.handleHovered : ""
      }`}
    />
  );
};

const SIDEBAR_CONFIG = {
  INITIAL_WIDTH: 300,
  MIN_WIDTH: 140,
  MAX_WIDTH: 600,
};

const Sidebar: React.FC<SidebarProps> = ({
  controller,
  children,
  onSettingsClick,
}) => {
  const [isResizing, setIsResizing] = useState(false);
  const [width, setWidth] = useState(SIDEBAR_CONFIG.INITIAL_WIDTH);
  const [showToggle, setShowToggle] = useState(false);

  const {
    project,
    addFolder,
    addFile,
    setNewlyCreatedId,
    openContextMenu,
    closeContextMenu,
    updateFile,
    updateFolder,
    isDragging: isGlobalDragging,
    setIsDragging,
  } = useProjectStore();
  const { post: createFile } = useCreateFile();
  const { post: createFolder } = useCreateFolder();
  const { patch: patchFile } = useUpdateFile();
  const { patch: patchFolder } = useUpdateFolder();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  const { setNodeRef: setRootDroppableRef, isOver: isOverRoot } = useDroppable({
    id: "root",
    data: {
      type: "folder",
      folder: { id: project?.root_folder_id },
    },
  });

  const handleDragStart = () => {
    setIsDragging(true);
    closeContextMenu();
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setIsDragging(false);
    const { active, over } = event;
    if (!over || !project) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || !overData) return;

    const targetFolderId = overData.folder?.id;
    if (!targetFolderId) return;

    if (activeData.type === "file") {
      const file = activeData.file;
      if (file.folder_id === targetFolderId) return;

      const updated = await patchFile(file.id, { folder_id: targetFolderId });
      if (updated) updateFile(updated);
    } else if (activeData.type === "folder") {
      const folder = activeData.folder;
      if (folder.parent_id === targetFolderId || folder.id === targetFolderId)
        return;

      // Prevent moving folder into its own children
      const isChild = (parent: string, child: string): boolean => {
        const directChildren = useProjectStore
          .getState()
          .folders.filter((f) => f.parent_id === parent);
        if (directChildren.some((f) => f.id === child)) return true;
        return directChildren.some((f) => isChild(f.id, child));
      };

      if (isChild(folder.id, targetFolderId)) return;

      const updated = await patchFolder(folder.id, {
        parent_id: targetFolderId,
      });
      if (updated) updateFolder(updated);
    }
  };

  const handleCreateDashboard = async () => {
    if (!project) return;
    const newFile = await createFile({
      name: "New Dashboard",
      resource_type: "dashboard",
      folder_id: project.root_folder_id,
    });
    if (newFile) {
      addFile(newFile);
      setNewlyCreatedId(newFile.id);
    }
  };

  const handleCreateTableSheet = async () => {
    if (!project) return;
    const newFile = await createFile({
      name: "New Table Sheet",
      resource_type: "table_sheet",
      folder_id: project.root_folder_id,
    });
    if (newFile) {
      addFile(newFile);
      setNewlyCreatedId(newFile.id);
    }
  };

  const handleCreateFolder = async () => {
    if (!project) return;
    const newSubFolder = await createFolder({
      name: "New Folder",
      parent_id: project.root_folder_id,
    });
    if (newSubFolder) {
      addFolder(newSubFolder);
      setNewlyCreatedId(newSubFolder.id);
    }
  };

  const contextMenuOptions = [
    { label: "New Dashboard", action: handleCreateDashboard },
    { label: "New Table Sheet", action: handleCreateTableSheet },
    { label: "New Folder", action: handleCreateFolder },
  ];

  const handleOpenContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      if (isGlobalDragging) return;
      openContextMenu(e.clientX, e.clientY, contextMenuOptions);
    },
    [openContextMenu, contextMenuOptions, isGlobalDragging],
  );

  // 1. Resize Logic
  useEffect(() => {
    if (!isResizing) return;

    const handlePointerMove = (e: PointerEvent) => {
      let newWidth = e.clientX;
      if (newWidth < SIDEBAR_CONFIG.MIN_WIDTH)
        newWidth = SIDEBAR_CONFIG.MIN_WIDTH;
      if (newWidth > SIDEBAR_CONFIG.MAX_WIDTH)
        newWidth = SIDEBAR_CONFIG.MAX_WIDTH;
      setWidth(newWidth);
    };

    const handlePointerUp = () => {
      setIsResizing(false);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);

      document.body.style.cursor = "default";
      document.body.style.userSelect = "auto";
    };
  }, [isResizing]);

  // 2. Proximity Hover Logic
  useEffect(() => {
    let animationFrameId: number;
    const DISTANCE_THRESHOLD = 30;

    const handleProximity = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        setShowToggle(true);
        return;
      }

      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        const edgeX = controller.isOpen ? width : 0;
        const distance = Math.abs(e.clientX - edgeX);
        const isNear = distance < DISTANCE_THRESHOLD && !isResizing;

        setShowToggle((prev) => (prev !== isNear ? isNear : prev));
      });
    };

    window.addEventListener("pointermove", handleProximity);

    return () => {
      window.removeEventListener("pointermove", handleProximity);
      cancelAnimationFrame(animationFrameId);
    };
  }, [controller.isOpen, width, isResizing]);

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.sidebarRoot} onContextMenu={handleOpenContextMenu}>
        {controller.isOpen && (
          <>
            <aside
              className={styles.mainContainer}
              style={{ width: `${width}px` }}
              onContextMenu={(e) => {
                e.preventDefault();
                handleOpenContextMenu(e);
              }}
            >
              <div
                className={styles.sidebarHeader}
                onContextMenu={(e) => {
                  e.stopPropagation();
                  handleOpenContextMenu(e);
                }}
              >
                <span className={styles.sidebarTitle}>EXPLORER</span>
                <div className={styles.headerActions}>
                  <IconButton
                    icon={<FolderPlus size={16} />}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCreateFolder();
                    }}
                    title="New Folder"
                  />
                </div>
              </div>
              <div
                className={`${styles.scrollContainer} ${isOverRoot ? styles.dragOver : ""}`}
                ref={setRootDroppableRef}
                onContextMenu={(e) => {
                  e.stopPropagation();
                  handleOpenContextMenu(e);
                }}
              >
                {children}
                <div
                  className={styles.filler}
                  onClick={() => useProjectStore.getState().closeContextMenu()}
                />
              </div>
              <div className={styles.settingsItem} onClick={onSettingsClick}>
                <Settings size={14} />
                <span>Settings</span>
              </div>
            </aside>
            <ResizeHandle
              isResizing={isResizing}
              setIsResizing={setIsResizing}
            />
          </>
        )}

        <div
          className={`${styles.toggleContainer} ${showToggle ? styles.toggleVisible : styles.toggleHidden}`}
          style={{ left: controller.isOpen ? `${width + 17}px` : "25px" }}
        >
          <Button
            onClick={controller.handleToggle}
            size="sm"
            variant="secondary"
            className={styles.toggleButton}
          >
            {controller.isOpen ? "<" : ">"}
          </Button>
        </div>
      </div>
    </DndContext>
  );
};

export default Sidebar;
