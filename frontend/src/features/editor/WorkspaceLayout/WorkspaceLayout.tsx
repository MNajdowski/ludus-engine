import { useEffect } from "react";
import { useParams } from "react-router-dom";
import Footer from "../../../components/layout/Footer/Footer";
import Header from "../../../components/layout/Header/Header";
import Sidebar from "../../explorer/Sidebar";
import styles from "./WorkspaceLayout.module.css";
import useOpenController from "../../../hooks/useOpenController";
import TabsPanel from "../../tabs/TabsPanel";
import useProjectStore from "../../../store/useProject";
import FileListElement from "../../explorer/FileListElement/FileListElement";
import FolderListElement from "../../explorer/FolderListElement/FolderListElement";
import TabContent from "../../tabs/TabContent";
import { OpenableResource } from "../../../models";
import { useFiles, useFolders, useProject } from "../../../api/hooks/domain";
import ContextMenu from "../../../components/ui/ContextMenu/ContextMenu";


const settings: OpenableResource = {
  id: "1",
  name: "Settings",
  resource_type: "settings",
};

const WorkspaceLayout = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const sidebarController = useOpenController(true);

  // Pull data from backend
  const { data: projectData } = useProject(projectId!);
  const { data: filesData } = useFiles();
  const { data: foldersData } = useFolders();
  
  const { 
    files, 
    folders, 
    project, 
    activeTab, 
    openTabs, 
    openTab, 
    setFiles, 
    setFolders, 
    setProject, 
    newlyCreatedId,
    contextMenu,
    closeContextMenu,
    resetStore
  } = useProjectStore();

  // Reset store on unmount or project change
  useEffect(() => {
    return () => resetStore();
  }, [projectId, resetStore]);

  useEffect(() => {
    const handleGlobalClick = () => {
      if (contextMenu.isOpen) closeContextMenu();
    };
    window.addEventListener("click", handleGlobalClick);
    window.addEventListener("contextmenu", handleGlobalClick);
    return () => {
      window.removeEventListener("click", handleGlobalClick);
      window.removeEventListener("contextmenu", handleGlobalClick);
    };
  }, [contextMenu.isOpen, closeContextMenu]);

  useEffect(() => {
    if (projectData) {
      setProject(projectData);
    }
  }, [projectData, setProject]);

  useEffect(() => {
    if (filesData) setFiles(filesData);
  }, [filesData, setFiles]);

  useEffect(() => {
    if (foldersData) setFolders(foldersData);
  }, [foldersData, setFolders]);
  
  // Direct children of the root folder
  const rootSubFolders = folders.filter(f => f.parent_id === project?.root_folder_id);
  const rootFiles = files.filter(f => f.folder_id === project?.root_folder_id);

  if (!project) return <div>Loading project...</div>;

  return (
    <div className={styles.layoutContainer}>
      <Header />

      <div className={styles.workspaceWrapper}>
        <Sidebar 
          controller={sidebarController}
          onSettingsClick={() => openTab({ id: "settings-1", entity_ref: settings })}
        >
          {rootSubFolders.map((folder) => (
            <FolderListElement 
              key={folder.id} 
              folder={folder} 
              level={0} 
              isInitialRename={folder.id === newlyCreatedId}
            />
          ))}

          {rootFiles.map((file) => (
            <FileListElement 
              key={file.id} 
              file={file} 
              level={0} 
              isInitialRename={file.id === newlyCreatedId}
            />
          ))}
        </Sidebar>

        <main className={styles.mainContainer}>
          {openTabs.length > 0 && <TabsPanel tabs={openTabs} />}
          <div className={styles.contentArea}>
              <TabContent activeTab={activeTab} />
          </div>
        </main>
      </div>

      <Footer />

      {contextMenu.isOpen && (
        <ContextMenu
          mousePosition={{ x: contextMenu.x, y: contextMenu.y }}
          options={contextMenu.options}
          onClose={closeContextMenu}
        />
      )}
    </div>
  );
};

export default WorkspaceLayout;
