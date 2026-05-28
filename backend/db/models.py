import uuid
from enum import Enum
from typing import Optional, List, Dict, Any
from sqlalchemy import Column, ForeignKey, UUID, String, JSON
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
    ui_metadata: Dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))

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
    ui_metadata: Optional[Dict[str, Any]] = None
   
   
   
### Table ###

class TableColumn(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    table_id: uuid.UUID = Field(
        sa_column=Column(UUID, ForeignKey("table.id", ondelete="CASCADE"), nullable=False)
    )
    parent_id: Optional[uuid.UUID] = Field(
        default=None, 
        sa_column=Column(UUID, ForeignKey("tablecolumn.id", ondelete="CASCADE"))
    )
    order_id: int
    field: str
    text: str
    type: str = Field(default="string")
    target_table_id: Optional[uuid.UUID] = Field(
        default=None, 
        sa_column=Column(UUID, ForeignKey("table.id", ondelete="SET NULL"))
    )
    target_column_id: Optional[uuid.UUID] = Field(
        default=None,
        sa_column=Column(UUID, ForeignKey("tablecolumn.id", ondelete="SET NULL"))
    )
    width: int = Field(default=100)
    ui_metadata: Dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    is_deleted: bool = Field(default=False)

    table: "Table" = Relationship(
        back_populates="columns",
        sa_relationship_kwargs={"foreign_keys": "[TableColumn.table_id]"}
    )
    
    parent: Optional["TableColumn"] = Relationship(
        back_populates="sub_columns",
        sa_relationship_kwargs={
            "remote_side": "TableColumn.id",
            "foreign_keys": "[TableColumn.parent_id]"
        }
    )
    sub_columns: List["TableColumn"] = Relationship(
        back_populates="parent",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"}
    )

class TableRow(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    table_id: uuid.UUID = Field(
        sa_column=Column(UUID, ForeignKey("table.id", ondelete="CASCADE"), nullable=False)
    )
    order_id: int
    data: Dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    is_deleted: bool = Field(default=False)
    
    table: "Table" = Relationship(
        back_populates="rows",
        sa_relationship_kwargs={"foreign_keys": "[TableRow.table_id]"}
    )

class Table(SQLModel, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    file_id: uuid.UUID = Field(
        sa_column=Column(UUID, ForeignKey("file.id", ondelete="CASCADE"), nullable=False)
    )
    order_id: int
    name: str
    origin: Dict[str, float] = Field(default_factory=dict, sa_column=Column(JSON))
    ui_metadata: Dict[str, Any] = Field(default_factory=dict, sa_column=Column(JSON))
    is_deleted: bool = Field(default=False)
    
    columns: List[TableColumn] = Relationship(
        back_populates="table", 
        sa_relationship_kwargs={
            "cascade": "all, delete-orphan",
            "primaryjoin": "Table.id == TableColumn.table_id"
        }
    )
    rows: List[TableRow] = Relationship(
        back_populates="table", 
        sa_relationship_kwargs={
            "cascade": "all, delete-orphan",
            "primaryjoin": "Table.id == TableRow.table_id"
        }
    )

# --- Table Request/Response Schemas ---

class ColumnDefinition(SQLModel):
    id: Optional[uuid.UUID] = None
    text: str
    type: str = "string"
    width: int = 100
    target_table_id: Optional[uuid.UUID] = None
    target_column_id: Optional[uuid.UUID] = None
    children: List["ColumnDefinition"] = []

class TableCreate(SQLModel):
    name: str
    file_id: uuid.UUID
    origin_x: float
    origin_y: float
    columns: List[ColumnDefinition] = []
    order_id: int = 0

class TableUpdate(SQLModel):
    name: Optional[str] = None
    order_id: Optional[int] = None
    origin: Optional[Dict[str, float]] = None
    ui_metadata: Optional[Dict[str, Any]] = None
    is_deleted: Optional[bool] = None
    columns: Optional[List[ColumnDefinition]] = None

class TableColumnUpdate(SQLModel):
    text: Optional[str] = None
    field: Optional[str] = None
    type: Optional[str] = None
    target_table_id: Optional[uuid.UUID] = None
    target_column_id: Optional[uuid.UUID] = None
    width: Optional[int] = None
    ui_metadata: Optional[Dict[str, Any]] = None
    is_deleted: Optional[bool] = None
    order_id: Optional[int] = None

class TableRowUpdate(SQLModel):
    data: Optional[Dict[str, Any]] = None
    order_id: Optional[int] = None
    is_deleted: Optional[bool] = None

class TableRowCreate(SQLModel):
    table_id: uuid.UUID
    order_id: int = 0
    data: Dict[str, Any] = {}

class TableRowBulkUpdate(SQLModel):
    id: uuid.UUID
    data: Optional[Dict[str, Any]] = None
    order_id: Optional[int] = None

class TableFullData(SQLModel):
    table: Table
    columns: List[TableColumn]
    rows: List[TableRow]
