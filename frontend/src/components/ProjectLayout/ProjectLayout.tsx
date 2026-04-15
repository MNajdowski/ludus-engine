import React from "react";
import Footer from "../Footer/Footer";
import Header from "../Header/Header";
import Sidebar from "../Sidebar/Sidebar";
import styles from "./ProjectLayout.module.css";
import useOpenController from "../../hooks/useOpenController";
import { TabsPanel } from "../Tabs/Tabs";
import useProjectStore from "../../store/useProject";

interface ProjectLayoutProps {
  children: React.ReactNode;
}

const ProjectLayout: React.FC<ProjectLayoutProps> = ({ children }) => {
  const sidebarController = useOpenController(true);

  // Pull openTabs directly from the store
  const { files, activeTab, openTabs, openTab } = useProjectStore();

  return (
    <div className={styles.layoutContainer}>
      <Header />

      <Sidebar controller={sidebarController}>
        {files.map((file) => (
          <div
            key={file.id}
            onClick={() =>
              openTab({ id: file.id, name: file.name, type: "file" })
            } // <-- Construct Tab here
          >
            {file.name}
          </div>
        ))}
        {/* Example of opening something that isn't a file: */}
        <div
          onClick={() =>
            openTab({ id: "settings-1", name: "Settings", type: "settings" })
          }
        >
          Open Settings
        </div>
      </Sidebar>

      {/* Feed the generic openTabs array directly into the panel */}
      <TabsPanel tabs={openTabs} />

      <main className={styles.mainContainer}>
        {children}
        <p>{activeTab?.name}</p>
      </main>

      <Footer />
    </div>
  );
};

export default ProjectLayout;
