import uuid
from enum import Enum
from typing import Optional, List
from sqlalchemy import Column, ForeignKey, UUID, String
from sqlmodel import Field, Relationship, SQLModel

# --- Shared Types ---

class ResourceType(str, Enum):
    DASHBOARD = "dashboard"
    TABLE_SHEET = "table_sheet"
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
   
   
   
### Table ###

class TableCell(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    column_id: uuid.UUID = Field(
        default=None, 
        sa_column=Column(UUID, ForeignKey("TableColumn.id", ondelete="CASCADE"))
    )
    row_id: uuid.UUID = Field(
        default=None, 
        sa_column=Column(UUID, ForeignKey("TableRow.id", ondelete="CASCADE"))
    )
    value: str
 
class TableColumn(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    order_id: int
    field: str
    text: str
    parent_id: Optional[uuid.UUID] = Field(
        default=None, 
        sa_column=Column(UUID, ForeignKey("TableColumn.id", ondelete="CASCADE"))
    )

    parent: Optional["Column"] = Relationship(
        back_populates="sub_columns",
        sa_relationship_kwargs={"remote_side": "TableColumn.id"}
    )
    sub_columns: List["Column"] = Relationship(
        back_populates="parent",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )

class TableRow(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    order_id: int
    cells: List[TableCell]
    
class Table(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    order_id: int
    name: str
    origin: Point
    columns: List["Column"]