import { File, Folder, Project, Table, TableFullData, TableColumn, TableRow, TableRowCreate } from "../../models";
import { ResourceType } from "../../types";
import { useGet } from "./useGet";
import { usePost, useDelete, usePatch, useUpload } from "./useMutation";

export const useProjects = () => useGet<Project[]>("/projects");
export const useProject = (id: string) => useGet<Project>(`/projects/${id}`);
export const useCreateProject = () => usePost<{ name: string; thumbnail_url?: string | null }, Project>("/projects");
export const useDeleteProject = () => useDelete("/projects");

export const useUploadFile = () => useUpload("/uploads");

export const useFolders = () => useGet<Folder[]>("/folders");
export const useCreateFolder = () => usePost<{ name: string; parent_id: string | null }, Folder>("/folders");
export const useUpdateFolder = () => usePatch<Partial<Folder>, Folder>("/folders");
export const useDeleteFolder = () => useDelete("/folders");

export const useFiles = () => useGet<File[]>("/files");
export const useCreateFile = () => usePost<{ name: string; resource_type: ResourceType; folder_id: string }, File>("/files");
export const useUpdateFile = () => usePatch<Partial<File>, File>("/files");
export const useDeleteFile = () => useDelete("/files");

// --- Table Hooks ---

export const useTables = (sheetId: string) => useGet<TableFullData[]>(`/tables?sheet_id=${sheetId}`);
export const useTableData = (tableId: string) => useGet<TableFullData>(`/tables/${tableId}/data`);
export interface ColumnDefinition {
    id?: string;
    text: string;
    type: string;
    width: number;
    target_table_id?: string | null;
    target_column_id?: string | null;
    children?: ColumnDefinition[];
}

export const useCreateTable = () => usePost<{ 
    name: string, 
    file_id: string, 
    origin_x: number, 
    origin_y: number, 
    columns: ColumnDefinition[] 
}, TableFullData>("/tables");
export const useUpdateTable = () => usePatch<any, Table>("/tables");
export const useDeleteTable = () => useDelete("/tables");
export const useBulkUpdateRows = (tableId: string) => usePatch<{ id: string, data?: Record<string, any>, order_id?: number }[], { message: string }>(`/tables/${tableId}/rows/bulk`);
export const useUpdateColumn = () => usePatch<any, TableColumn>("/columns");
export const useUpdateRow = () => usePatch<any, TableRow>("/rows");
export const useCreateRow = () => usePost<TableRowCreate, TableRow>("/rows");
export const useDeleteRow = () => useDelete("/rows");
export const useDeleteColumn = () => useDelete("/columns");
export const useGetRow = (rowId: string | null) => useGet<TableRow>(rowId ? `/rows/${rowId}` : null);
export const useSearchRows = (tableId: string, q: string) => useGet<TableRow[]>(q ? `/tables/${tableId}/rows/search?q=${q}` : null);
