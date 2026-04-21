import uuid
from enum import Enum
from typing import Optional, List
from sqlalchemy import Column, ForeignKey, UUID, String
from sqlmodel import Field, Relationship, SQLModel

# --- Shared Types ---

class ResourceType(str, Enum):
    DASHBOARD = "dashboard"
    CARD_TEMPLATE = "card_template"
    CARDS_SET = "cards_set"
    SETTINGS = "settings"

class Point(SQLModel):
    x: float = 0.0
    y: float = 0.0

# --- Project Models ---

class Project(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str
    thumbnail_url: Optional[str] = None
    root_folder_id: uuid.UUID = Field(
        sa_column=Column(UUID, ForeignKey("folder.id", ondelete="CASCADE"), nullable=False)
    )

    root_folder: "Folder" = Relationship()

class ProjectCreate(SQLModel):
    name: str
    thumbnail_url: Optional[str] = None

class ProjectUpdate(SQLModel):
    name: Optional[str] = None
    thumbnail_url: Optional[str] = None

# --- Folder Models ---

class Folder(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str

    parent_id: Optional[uuid.UUID] = Field(
        default=None, 
        sa_column=Column(UUID, ForeignKey("folder.id", ondelete="CASCADE"))
    )

    parent: Optional["Folder"] = Relationship(
        back_populates="sub_folders",
        sa_relationship_kwargs={"remote_side": "Folder.id"}
    )
    sub_folders: List["Folder"] = Relationship(
        back_populates="parent",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )
    files: List["File"] = Relationship(
        back_populates="folder",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )

class FolderCreate(SQLModel):
    name: str
    parent_id: Optional[uuid.UUID] = None

class FolderUpdate(SQLModel):
    name: Optional[str] = None
    parent_id: Optional[uuid.UUID] = None

# --- File Models ---

class File(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str
    resource_type: str = Field(sa_column=Column(String, nullable=False))

    folder_id: uuid.UUID = Field(
        sa_column=Column(UUID, ForeignKey("folder.id", ondelete="CASCADE"), nullable=False)
    )

    folder: "Folder" = Relationship(back_populates="files")

class FileCreate(SQLModel):
    name: str
    resource_type: ResourceType
    folder_id: uuid.UUID

class FileUpdate(SQLModel):
    name: Optional[str] = None
    folder_id: Optional[uuid.UUID] = None