import { create } from "zustand";
import { File, Folder, Project, Tab, Table, TableColumn, TableRow, TableAction, TableFullData } from "../models";

interface ProjectStore {
  folders: Folder[];
  files: File[];
  project: Project | null;
  newlyCreatedId: string | null;
  isDragging: boolean;

  // Table State
  tables: Table[];
  columns: TableColumn[];
  rows: TableRow[];
  undoStack: TableAction[];
  redoStack: TableAction[];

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
  
  // Table Actions
  setTableData: (tableId: string, data: TableFullData) => void;
  addTable: (table: Table, columns: TableColumn[], rows: TableRow[]) => void;
  updateTable: (tableId: string, data: Partial<Table>) => void;
  deleteTable: (tableId: string) => void;
  addRow: (row: TableRow) => void;
  deleteRow: (rowId: string) => void;
  reorderRows: (newRows: TableRow[]) => void;
  updateCell: (rowId: string, columnField: string, newValue: any, isLocalOnly?: boolean) => void;
  executeAction: (action: TableAction, isUndoRedo?: boolean) => void;
  undo: () => void;
  redo: () => void;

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

  tables: [],
  columns: [],
  rows: [],
  undoStack: [],
  redoStack: [],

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

  // --- Table Implementation ---

  setTableData: (tableId, data) => set((state) => ({
    tables: [...state.tables.filter(t => t.id !== tableId), data.table],
    columns: [...state.columns.filter(c => c.table_id !== tableId), ...data.columns],
    rows: [...state.rows.filter(r => r.table_id !== tableId), ...data.rows],
  })),

  addTable: (table, columns, rows) => set((state) => ({
    tables: [...state.tables, table],
    columns: [...state.columns, ...columns],
    rows: [...state.rows, ...rows],
  })),

  updateTable: (tableId, data) => set((state) => ({
    tables: state.tables.map(t => t.id === tableId ? { ...t, ...data } : t)
  })),

  deleteTable: (tableId) => {
    get().executeAction({ type: 'SOFT_DELETE_TABLE', tableId });
  },

  addRow: (row) => set((state) => ({
    rows: [...state.rows, row]
  })),

  deleteRow: (rowId) => {
    get().executeAction({ type: 'SOFT_DELETE_ROW', rowId });
  },

  reorderRows: (newRows) => set({ rows: newRows }),

  updateCell: (rowId, columnField, newValue, isLocalOnly = false) => {
    const row = get().rows.find(r => r.id === rowId);
    if (!row) return;

    const oldValue = row.data[columnField];
    if (oldValue === newValue) return;

    const action: TableAction = {
      type: 'UPDATE_CELL',
      rowId,
      columnField,
      oldValue,
      newValue
    };

    get().executeAction(action, isLocalOnly);
  },

  executeAction: (action, isUndoRedo = false) => {
    set((state) => {
      let nextRows = [...state.rows];
      let nextColumns = [...state.columns];
      let nextTables = [...state.tables];

      switch (action.type) {
        case 'UPDATE_TABLE':
          nextTables = nextTables.map(t => t.id === action.tableId ? { ...t, ...action.newData } : t);
          break;
        case 'SOFT_DELETE_TABLE':
          nextTables = nextTables.map(t => t.id === action.tableId ? { ...t, is_deleted: true } : t);
          break;
        case 'RESTORE_TABLE':
          nextTables = nextTables.map(t => t.id === action.tableId ? { ...t, is_deleted: false } : t);
          break;
        case 'UPDATE_CELL':
          nextRows = nextRows.map(r => r.id === action.rowId ? {
            ...r,
            data: { ...r.data, [action.columnField]: action.newValue }
          } : r);
          break;
        case 'UPDATE_ROW':
          nextRows = nextRows.map(r => r.id === action.rowId ? { ...r, ...action.newData } : r);
          break;
        case 'UPDATE_COLUMN':
          nextColumns = nextColumns.map(c => c.id === action.columnId ? { ...c, ...action.newData } : c);
          break;
        case 'REORDER_ROWS':
          // Replaces only the rows for the specific table
          const otherRows = nextRows.filter(r => r.table_id !== action.tableId);
          nextRows = [...otherRows, ...action.newRows];
          break;
        case 'SOFT_DELETE_ROW':
          nextRows = nextRows.map(r => r.id === action.rowId ? { ...r, is_deleted: true } : r);
          break;
        case 'RESTORE_ROW':
          nextRows = nextRows.map(r => r.id === action.rowId ? { ...r, is_deleted: false } : r);
          break;
      }

      const nextUndoStack = isUndoRedo ? state.undoStack : [action, ...state.undoStack].slice(0, 50);
      const nextRedoStack = isUndoRedo ? state.redoStack : [];

      return {
        tables: nextTables,
        rows: nextRows,
        columns: nextColumns,
        undoStack: nextUndoStack,
        redoStack: nextRedoStack
      };
    });
  },

  undo: () => {
    const { undoStack } = get();
    if (undoStack.length === 0) return;

    const [action, ...restUndo] = undoStack;
    let inverseAction: TableAction | null = null;

    switch (action.type) {
      case 'UPDATE_TABLE':
        inverseAction = { ...action, newData: action.oldData, oldData: action.newData };
        break;
      case 'UPDATE_COLUMN':
        inverseAction = { ...action, newData: action.oldData, oldData: action.newData };
        break;
      case 'UPDATE_CELL':
        inverseAction = { ...action, newValue: action.oldValue, oldValue: action.newValue };
        break;
      case 'UPDATE_ROW':
        inverseAction = { ...action, newData: action.oldData, oldData: action.newData };
        break;
      case 'REORDER_ROWS':
        inverseAction = { ...action, newRows: action.oldRows, oldRows: action.newRows };
        break;
      case 'SOFT_DELETE_TABLE':
        inverseAction = { type: 'RESTORE_TABLE', tableId: action.tableId };
        break;
      case 'RESTORE_TABLE':
        inverseAction = { type: 'SOFT_DELETE_TABLE', tableId: action.tableId };
        break;
      case 'SOFT_DELETE_ROW':
        inverseAction = { type: 'RESTORE_ROW', rowId: action.rowId };
        break;
      case 'RESTORE_ROW':
        inverseAction = { type: 'SOFT_DELETE_ROW', rowId: action.rowId };
        break;
    }

    if (inverseAction) {
      set((state) => ({ undoStack: restUndo, redoStack: [action, ...state.redoStack] }));
      get().executeAction(inverseAction, true);
    }
  },

  redo: () => {
    const { redoStack } = get();
    if (redoStack.length === 0) return;

    const [action, ...restRedo] = redoStack;
    
    set((state) => ({ redoStack: restRedo, undoStack: [action, ...state.undoStack] }));
    get().executeAction(action, true);
  },

  // --- End Table Implementation ---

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
