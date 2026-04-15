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
  const { openTab, closeTab } = useProjectStore();

  const handleOpenTab = (e: React.MouseEvent<HTMLDivElement>, targetTab: Tab) => {
    e.stopPropagation();
    openTab(targetTab);
  };

  const handleCloseTab = (e: React.MouseEvent<HTMLDivElement>, tabId: string) => {
    e.stopPropagation();
    closeTab(tabId);
  };

  return (
    <div className={styles.tab} onClick={(e) => handleOpenTab(e, tab)}>
      {tab.name}
      <div onClick={(e) => handleCloseTab(e, tab.id)}>x</div>
    </div>
  );
};

export const TabsPanel: React.FC<TabsPanelProps> = ({ tabs }) => {
  return (
    <div className={styles.tabsContainer}>
      {tabs.map((tab) => (
        <TabButton key={tab.id} tab={tab} />
      ))}
    </div>
  );
};
