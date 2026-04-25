import React from "react";
import styles from "./Tabs.module.css";
import { Tab } from "../../models";
import useProjectStore from "../../store/useProject";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface TabButtonProps {
  tab: Tab;
}

interface TabsPanelProps {
  tabs: Tab[];
}

const TabButton: React.FC<TabButtonProps> = ({ tab }) => {
  const { openTab, closeTab, activeTab } = useProjectStore();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tab.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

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
      ref={setNodeRef}
      style={style}
      className={`${styles.tab} ${isActive ? styles.activeTab : ""}`}
      onClick={(e) => handleOpenTab(e, tab)}
      {...attributes}
      {...listeners}
    >
      <span className={styles.tabName}>{tab.entity_ref.name}</span>
      <div
        className={styles.closeButton}
        onClick={(e) => handleCloseTab(e, tab.id)}
        onPointerDown={(e) => e.stopPropagation()} // Prevent drag start when clicking close
        title="Close"
      >
        &times;
      </div>
    </div>
  );
};

const TabsPanel: React.FC<TabsPanelProps> = ({ tabs }) => {
  const { reorderTabs, closeContextMenu } = useProjectStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tabs.findIndex((t) => t.id === active.id);
      const newIndex = tabs.findIndex((t) => t.id === over.id);
      
      const newTabs = arrayMove(tabs, oldIndex, newIndex);
      reorderTabs(newTabs);
    }
  };

  const handleDragStart = () => {
    closeContextMenu();
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={tabs.map(t => t.id)} strategy={horizontalListSortingStrategy}>
        <div className={styles.tabsContainer}>
          {tabs.map((tab) => (
            <TabButton key={tab.id} tab={tab} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};

export default TabsPanel;
