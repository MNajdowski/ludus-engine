import { create } from "zustand";
import { File, Folder, Project, Tab } from "../models";

interface ProjectStore {
  folders: Folder[];
  files: File[];
  project: Project;

  openTabs: Tab[];
  activeTab: Tab | undefined;
  previousTab: Tab | undefined;

  createFolder: (newFolder: Folder) => void;
  openTab: (tab: Tab) => void;
  closeTab: (tabId: string) => void;
}

const initialState = {
  folders: [{ id: "1", root_folder: true, name: "folder1", parent_id: null }],
  files: [
    { id: "1", name: "file1", type: "dashboard", folder_id: "1" },
    { id: "2", name: "file2", type: "card_template", folder_id: "1" },
    { id: "3", name: "file3", type: "card_set", folder_id: "1" },
    { id: "4", name: "file4", type: "notes", folder_id: "1" },
  ],
  project: { id: "1", name: "project1", root_folder_id: "1" },

  openTabs: [],
  activeTab: undefined,
  previousTab: undefined,
};

const useProjectStore = create<ProjectStore>()((set, get) => ({
  ...initialState,

  createFolder: (newFolder: Folder) =>
    set((state) => ({ folders: [...state.folders, newFolder] })),

  openTab: (newTab) =>
    set((state) => {
      // Do nothing if the requested tab is already active
      if (state.activeTab?.id === newTab.id) return state;

      // Check if it's already open in the background
      const isAlreadyOpen = state.openTabs.some((t) => t.id === newTab.id);
      const updatedTabs = isAlreadyOpen ? state.openTabs : [...state.openTabs, newTab];

      return {
        previousTab: state.activeTab,
        activeTab: newTab,
        openTabs: updatedTabs,
      };
    }),

  closeTab: (tabId) =>
    set((state) => {
      const isClosingActive = state.activeTab?.id === tabId;
      const updatedTabs = state.openTabs.filter((t) => t.id !== tabId);

      let nextActiveTab = state.activeTab;
      let nextPreviousTab = state.previousTab;

      if (isClosingActive) {
        // Check if previous tab exists and is still open
        const isPrevTabOpen = state.previousTab && updatedTabs.some((t) => t.id === state.previousTab?.id);

        if (isPrevTabOpen) {
          nextActiveTab = state.previousTab;
        } else {
          // Fallback: grab the last available open tab, or undefined if empty
          nextActiveTab = updatedTabs.length > 0 ? updatedTabs[updatedTabs.length - 1] : undefined;
        }
        
        nextPreviousTab = undefined;
      } else if (state.previousTab?.id === tabId) {
        nextPreviousTab = undefined;
      }

      return {
        activeTab: nextActiveTab,
        previousTab: nextPreviousTab,
        openTabs: updatedTabs,
      };
    }),
}));

export default useProjectStore;
