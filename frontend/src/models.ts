import { ResourceType } from "./types";

export interface OpenableResource {
  id: string;
  name: string;
  resource_type: ResourceType;
}

export interface Project {
  id: string;
  name: string;
  thumbnail_url: string | null;
  root_folder_id: string;
}

export interface Folder {
  id: string;
  name: string;
  parent_id: string | null;
}

export interface File extends OpenableResource {
  folder_id: string;
}

export interface Tab {
  id: string;
  name: string;
  entity_ref: OpenableResource;
}
