import { create } from "zustand";
import { File, Folder, Project, Tab } from "../models";

interface ProjectStore {
  folders: Folder[];
  files: File[];
  project: Project | null;
  newlyCreatedId: string | null;
  isDragging: boolean;

  openTabs: Tab[];
  activeTab: Tab | undefined;
  previousTab: Tab | undefined;

  contextMenu: {
    isOpen: boolean;
    x: number;
    y: number;
    options: { label: string; action: () => void; variant?: "danger" }[];
  };

  setFolders: (folders: Folder[]) => void;
  setFiles: (files: File[]) => void;
  setProject: (project: Project) => void;
  setNewlyCreatedId: (id: string | null) => void;
  setIsDragging: (isDragging: boolean) => void;
  addFolder: (folder: Folder) => void;
  addFile: (file: File) => void;
  updateFolder: (folder: Folder) => void;
  updateFile: (file: File) => void;
  deleteFolder: (folderId: string) => void;
  deleteFile: (fileId: string) => void;
  createFolder: (newFolder: Folder) => void;
  openTab: (tab: Tab) => void;
  closeTab: (tabId: string) => void;
  reorderTabs: (newTabs: Tab[]) => void;
  openContextMenu: (
    x: number,
    y: number,
    options: { label: string; action: () => void; variant?: "danger" }[]
  ) => void;
  closeContextMenu: () => void;
  resetStore: () => void;
}

const initialState = {
  folders: [],
  files: [],
  project: null,
  newlyCreatedId: null,
  isDragging: false,

  openTabs: [],
  activeTab: undefined,
  previousTab: undefined,

  contextMenu: {
    isOpen: false,
    x: 0,
    y: 0,
    options: [],
  },
};

const useProjectStore = create<ProjectStore>()((set, get) => ({
  ...initialState,

  setFolders: (folders) => set({ folders }),
  setFiles: (files) => set({ files }),
  setProject: (project) => set({ project }),
  setNewlyCreatedId: (id) => set({ newlyCreatedId: id }),
  setIsDragging: (isDragging) => set({ isDragging }),

  reorderTabs: (newTabs) => set({ openTabs: newTabs }),

  openContextMenu: (x, y, options) => set({ contextMenu: { isOpen: true, x, y, options } }),
  closeContextMenu: () => set({ contextMenu: { ...get().contextMenu, isOpen: false } }),
  resetStore: () => set(initialState),

  addFolder: (folder) =>
    set((state) => ({ folders: [...state.folders, folder] })),

  addFile: (file) =>
    set((state) => ({ files: [...state.files, file] })),

  updateFolder: (updatedFolder) =>
    set((state) => ({
      folders: state.folders.map((f) =>
        f.id === updatedFolder.id ? updatedFolder : f
      ),
    })),

  updateFile: (updatedFile) =>
    set((state) => ({
      files: state.files.map((f) =>
        f.id === updatedFile.id ? updatedFile : f
      ),
      // Tab names are now derived from entity_ref, so we just update the ref
      openTabs: state.openTabs.map((t) =>
        t.entity_ref.id === updatedFile.id ? { ...t, entity_ref: updatedFile } : t
      ),
      activeTab:
        state.activeTab?.entity_ref.id === updatedFile.id
          ? { ...state.activeTab, entity_ref: updatedFile }
          : state.activeTab,
    })),

  deleteFile: (fileId) => {
    // We need to close the tab first to handle state selection logic in closeTab
    get().closeTab(fileId);
    set((state) => ({
      files: state.files.filter((f) => f.id !== fileId),
    }));
  },

  deleteFolder: (folderId) => {
    set((state) => {
      // Find all nested content to clean up
      const getAllChildFolderIds = (id: string): string[] => {
        const direct = state.folders.filter((f) => f.parent_id === id).map((f) => f.id);
        return [id, ...direct.flatMap((d) => getAllChildFolderIds(d))];
      };

      const folderIdsToRemove = getAllChildFolderIds(folderId);

      // Close tabs for all files in these folders
      const filesToRemove = state.files.filter((f) => folderIdsToRemove.includes(f.folder_id));
      filesToRemove.forEach((f) => get().closeTab(f.id));

      return {
        folders: state.folders.filter((f) => !folderIdsToRemove.includes(f.id)),
        files: state.files.filter((f) => !folderIdsToRemove.includes(f.folder_id)),
      };
    });
  },

  createFolder: (newFolder: Folder) =>
    set((state) => ({ folders: [...state.folders, newFolder] })),

  openTab: (newTab) =>
    set((state) => {
      // Do nothing if the requested tab is already active
      if (state.activeTab?.id === newTab.id) return state;

      // Check if it's already open in the background
      const isAlreadyOpen = state.openTabs.some((t) => t.id === newTab.id);
      const updatedTabs = isAlreadyOpen
        ? state.openTabs
        : [...state.openTabs, newTab];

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
        const isPrevTabOpen =
          state.previousTab &&
          updatedTabs.some((t) => t.id === state.previousTab?.id);

        if (isPrevTabOpen) {
          nextActiveTab = state.previousTab;
        } else {
          // Fallback: grab the last available open tab, or undefined if empty
          nextActiveTab =
            updatedTabs.length > 0
              ? updatedTabs[updatedTabs.length - 1]
              : undefined;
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
