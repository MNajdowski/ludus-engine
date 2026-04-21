import React, { useEffect } from "react";
import Footer from "../Footer/Footer";
import Header from "../Header/Header";
import Sidebar from "../../explorer/Sidebar";
import styles from "./ProjectLayout.module.css";
import useOpenController from "../../../hooks/useOpenController";
import TabsPanel from "../../tabs/TabsPanel";
import useProjectStore from "../../../store/useProject";
import FileListElement from "../../explorer/FileListElement/FileListElement";
import FolderListElement from "../../explorer/FolderListElement/FolderListElement";
import TabContent from "../../tabs/TabContent";
import { OpenableResource } from "../../../models";
import { useFiles, useFolders, useProjects } from "../../../api/hooks/domain";
import ContextMenu from "../../ui/ContextMenu/ContextMenu";


const settings: OpenableResource = {
  id: "1",
  name: "Settings",
  resource_type: "settings",
};

const ProjectLayout = () => {
  const sidebarController = useOpenController(true);

  // Pull data from backend
  const { data: projectsData } = useProjects();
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
    closeContextMenu
  } = useProjectStore();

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
    if (projectsData && projectsData.length > 0) {
      setProject(projectsData[0]);
    }
  }, [projectsData, setProject]);

  useEffect(() => {
    if (filesData) setFiles(filesData);
  }, [filesData, setFiles]);

  useEffect(() => {
    if (foldersData) setFolders(foldersData);
  }, [foldersData, setFolders]);
  
  // Direct children of the root folder
  const rootSubFolders = folders.filter(f => f.parent_id === project?.root_folder_id);
  const rootFiles = files.filter(f => f.folder_id === project?.root_folder_id);

  return (
    <div className={styles.layoutContainer}>
      <Header />

      <div className={styles.workspaceWrapper}>
        <Sidebar 
          controller={sidebarController}
          onSettingsClick={() => openTab({ id: "settings-1", name: "Settings", entity_ref: settings })}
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

export default ProjectLayout;
