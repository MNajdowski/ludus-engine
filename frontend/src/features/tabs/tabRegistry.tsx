import React from "react";
import { ResourceType } from "../../types";
import DashboardTab from "../editor/Dashboard/DashboardTab";
import TableSheet from "../editor/TableSheet/TableSheet";

export interface TabComponentProps {
  entityId: string;
}

const CardTemplateEditor: React.FC<TabComponentProps> = () => <div>Card Template Editor</div>;
const CardsSetEditor: React.FC<TabComponentProps> = () => <div>Cards Set Editor</div>;
const SettingsEditor: React.FC<TabComponentProps> = () => <div>Settings Editor</div>;

export const TAB_REGISTRY: Record<ResourceType, React.FC<TabComponentProps>> = {
  dashboard: DashboardTab as React.FC<TabComponentProps>,
  table_sheet: TableSheet as React.FC<TabComponentProps>,
  card_template: CardTemplateEditor,
  cards_set: CardsSetEditor,
  settings: SettingsEditor,
};
