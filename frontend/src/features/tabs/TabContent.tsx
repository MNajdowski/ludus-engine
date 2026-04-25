import React from "react";
import { Tab } from "../../models";
import WelcomeScreen from "../editor/Welcome/WelcomeScreen";
import { TAB_REGISTRY } from "./tabRegistry";

interface TabContentProps {
  activeTab: Tab | undefined;
}

const TabContent: React.FC<TabContentProps> = ({ activeTab }) => {
  if (!activeTab) return <WelcomeScreen />;

  const TabComponent = TAB_REGISTRY[activeTab.entity_ref.resource_type];

  if (!TabComponent) {
    return (
      <div style={{ padding: "20px", color: "var(--danger)" }}>
        Unrecognized resource type: {activeTab.entity_ref.resource_type}
      </div>
    );
  }

  return <TabComponent entityId={activeTab.entity_ref.id} />;
};

export default TabContent;
