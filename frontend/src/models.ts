export type Folder = {
  id: string;
  root_folder: boolean;
  name: string;
  parent_id: string | null;
};

export type File = {
  id: string;
  name: string;
  type: string;
  folder_id: string;
};

export type Project = {
  id: string;
  name: string;
  root_folder_id: string;
};

export type Tab = {
  id: string;
  name: string;
  type: string; // e.g., 'file', 'settings', 'profile'
};
