import { File, Folder, Project } from "../../models";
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
