import React from "react";
import styles from "./Tabs.module.css";
import { Tab } from "../../models";
import useProjectStore from "../../store/useProject";

interface TabButtonProps {
  tab: Tab;
}

interface TabsPanelProps {
  tabs: Tab[];
}

const TabButton: React.FC<TabButtonProps> = ({ tab }) => {
  // Assuming your store has a way to identify the active tab (e.g., activeTabId)
  const { openTab, closeTab, activeTab } = useProjectStore();

  const handleOpenTab = (e: React.MouseEvent<HTMLDivElement>, targetTab: Tab) => {
    e.stopPropagation();
    openTab(targetTab);
  };

  const handleCloseTab = (e: React.MouseEvent<HTMLDivElement>, tabId: string) => {
    e.stopPropagation();
    closeTab(tabId);
  };

  const isActive = activeTab?.id === tab.id;

  return (
    <div 
      className={`${styles.tab} ${isActive ? styles.activeTab : ""}`} 
      onClick={(e) => handleOpenTab(e, tab)}
    >
      <span className={styles.tabName}>{tab.name}</span>
      <div 
        className={styles.closeButton} 
        onClick={(e) => handleCloseTab(e, tab.id)}
        title="Close"
      >
        &times;
      </div>
    </div>
  );
};

const TabsPanel: React.FC<TabsPanelProps> = ({ tabs }) => {
  return (
    <div className={styles.tabsContainer}>
      {tabs.map((tab) => (
        <TabButton key={tab.id} tab={tab} />
      ))}
    </div>
  );
};

export default TabsPanel
