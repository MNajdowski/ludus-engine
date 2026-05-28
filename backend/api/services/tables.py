import uuid
from typing import List, Optional, Dict, Any
from sqlmodel import Session, select, col
from db.models import Table, TableColumn, TableRow, TableCreate, TableUpdate, TableColumnUpdate, TableRowCreate, TableRowUpdate, TableRowBulkUpdate, TableFullData, Point

class TableService:
    @staticmethod
    def create_table(session: Session, table_data: TableCreate) -> Table:
        # 1. Create the Table
        new_table = Table(
            name=table_data.name,
            file_id=table_data.file_id,
            origin=Point(x=table_data.origin_x, y=table_data.origin_y).model_dump(),
            order_id=table_data.order_id
        )
        session.add(new_table)
        session.commit()
        session.refresh(new_table)

        # 2. Recursively Create Columns
        def create_columns_recursive(cols: List[Any], parent_id: Optional[uuid.UUID] = None):
            for i, col_def in enumerate(cols):
                # Generate a safe field name if not provided (though definitions don't have them yet)
                # We'll use a simple slugify-like approach or just generic field names
                safe_text = col_def.text.lower().replace(" ", "_")
                field_name = f"{safe_text}_{str(uuid.uuid4())[:4]}"
                
                db_col = TableColumn(
                    table_id=new_table.id,
                    parent_id=parent_id,
                    order_id=i,
                    field=field_name,
                    text=col_def.text,
                    type=col_def.type,
                    width=col_def.width,
                    target_table_id=col_def.target_table_id,
                    target_column_id=col_def.target_column_id
                )
                session.add(db_col)
                session.commit()
                session.refresh(db_col)
                
                if col_def.children:
                    create_columns_recursive(col_def.children, db_col.id)

        if table_data.columns:
            create_columns_recursive(table_data.columns)
        else:
            # Fallback to a single generic column if none provided
            generic_col = TableColumn(
                table_id=new_table.id,
                order_id=0,
                field="column_0",
                text="Column 1",
                type="string",
                width=100
            )
            session.add(generic_col)
            session.commit()
        
        # 3. Create One Empty Row
        row = TableRow(
            table_id=new_table.id,
            order_id=0,
            data={}
        )
        session.add(row)
        
        session.commit()
        session.refresh(new_table)
        return new_table

    @staticmethod
    def create_row(session: Session, row_data: TableRowCreate) -> TableRow:
        new_row = TableRow(
            table_id=row_data.table_id,
            order_id=row_data.order_id,
            data=row_data.data
        )
        session.add(new_row)
        session.commit()
        session.refresh(new_row)
        return new_row

    @staticmethod
    def get_tables_by_sheet(session: Session, file_id: uuid.UUID) -> List[TableFullData]:
        stmt = select(Table).where(col(Table.file_id) == file_id, col(Table.is_deleted) == False).order_by(col(Table.order_id))
        tables = session.exec(stmt).all()
        
        results = []
        for table in tables:
            data = TableService.get_table_data(session, table.id)
            if data:
                results.append(data)
        return results

    @staticmethod
    def update_table(session: Session, table_id: uuid.UUID, table_update: TableUpdate) -> Optional[Table]:
        db_table = session.get(Table, table_id)
        if not db_table:
            return None
        
        update_data = table_update.model_dump(exclude_none=True)
        
        # Handle columns synchronization if provided
        if "columns" in update_data:
            new_columns_def = update_data.pop("columns")
            
            # 1. Get all current columns
            existing_cols = session.exec(select(TableColumn).where(col(TableColumn.table_id) == table_id)).all()
            existing_ids = {c.id for c in existing_cols}
            
            # 2. Track which IDs are still in the new definition
            kept_ids = set()
            
            def sync_columns_recursive(cols_def: List[Dict[str, Any]], parent_id: Optional[uuid.UUID] = None):
                for i, col_def in enumerate(cols_def):
                    col_id = col_def.get("id")
                    
                    if col_id and col_id in existing_ids:
                        # Update existing column
                        db_col = session.get(TableColumn, col_id)
                        db_col.text = col_def["text"]
                        db_col.type = col_def["type"]
                        db_col.width = col_def["width"]
                        db_col.target_table_id = col_def.get("target_table_id")
                        db_col.target_column_id = col_def.get("target_column_id")
                        db_col.order_id = i
                        db_col.parent_id = parent_id
                        session.add(db_col)
                        kept_ids.add(col_id)
                    else:
                        # Create new column
                        safe_text = col_def["text"].lower().replace(" ", "_")
                        field_name = f"{safe_text}_{str(uuid.uuid4())[:4]}"
                        db_col = TableColumn(
                            table_id=table_id,
                            parent_id=parent_id,
                            order_id=i,
                            field=field_name,
                            text=col_def["text"],
                            type=col_def["type"],
                            width=col_def["width"],
                            target_table_id=col_def.get("target_table_id"),
                            target_column_id=col_def.get("target_column_id")
                        )
                        session.add(db_col)
                        session.commit()
                        session.refresh(db_col)
                        # We don't need to add to kept_ids as it wasn't in existing_ids
                    
                    if col_def.get("children"):
                        sync_columns_recursive(col_def["children"], db_col.id)

            sync_columns_recursive(new_columns_def)
            
            # 3. Hard delete columns that were removed from the definition
            removed_ids = existing_ids - kept_ids
            for rid in removed_ids:
                col_to_del = session.get(TableColumn, rid)
                if col_to_del:
                    session.delete(col_to_del)

        # Handle remaining table updates (name, etc)
        for key, value in update_data.items():
            setattr(db_table, key, value)
            
        session.add(db_table)
        session.commit()
        session.refresh(db_table)
        return db_table

    @staticmethod
    def delete_table(session: Session, table_id: uuid.UUID) -> bool:
        db_table = session.get(Table, table_id)
        if not db_table:
            return False
        
        # Soft delete
        db_table.is_deleted = True
        session.add(db_table)
        session.commit()
        return True

    @staticmethod
    def get_table_data(session: Session, table_id: uuid.UUID) -> Optional[TableFullData]:
        table = session.get(Table, table_id)
        if not table:
            return None
        
        # Fetch columns and rows (non-deleted)
        columns_stmt = select(TableColumn).where(col(TableColumn.table_id) == table_id, col(TableColumn.is_deleted) == False).order_by(col(TableColumn.order_id))
        rows_stmt = select(TableRow).where(col(TableRow.table_id) == table_id, col(TableRow.is_deleted) == False).order_by(col(TableRow.order_id))
        
        columns = list(session.exec(columns_stmt).all())
        rows = list(session.exec(rows_stmt).all())
        
        return TableFullData(table=table, columns=columns, rows=rows)

    @staticmethod
    def bulk_update_rows(session: Session, table_id: uuid.UUID, updates: List[TableRowBulkUpdate]) -> bool:
        for update in updates:
            db_row = session.get(TableRow, update.id)
            if db_row and db_row.table_id == table_id:
                # Update order_id if provided
                if update.order_id is not None:
                    db_row.order_id = update.order_id
                
                # Merge JSON data if provided
                if update.data is not None:
                    current_data = dict(db_row.data) if db_row.data else {}
                    current_data.update(update.data)
                    db_row.data = current_data
                
                session.add(db_row)
        
        session.commit()
        return True

    @staticmethod
    def update_column(session: Session, column_id: uuid.UUID, column_update: TableColumnUpdate) -> Optional[TableColumn]:
        db_column = session.get(TableColumn, column_id)
        if not db_column:
            return None
        
        update_data = column_update.model_dump(exclude_none=True)
        for key, value in update_data.items():
            setattr(db_column, key, value)
            
        session.add(db_column)
        session.commit()
        session.refresh(db_column)
        return db_column

    @staticmethod
    def update_row(session: Session, row_id: uuid.UUID, row_update: TableRowUpdate) -> Optional[TableRow]:
        db_row = session.get(TableRow, row_id)
        if not db_row:
            return None
        
        update_data = row_update.model_dump(exclude_none=True)
        if "data" in update_data:
            current_data = dict(db_row.data) if db_row.data else {}
            current_data.update(update_data["data"])
            db_row.data = current_data
            del update_data["data"]
            
        for key, value in update_data.items():
            setattr(db_row, key, value)
            
        session.add(db_row)
        session.commit()
        session.refresh(db_row)
        return db_row

    @staticmethod
    def get_row(session: Session, row_id: uuid.UUID) -> Optional[TableRow]:
        return session.get(TableRow, row_id)

    @staticmethod
    def delete_column_hard(session: Session, column_id: uuid.UUID) -> bool:
        column = session.get(TableColumn, column_id)
        if not column:
            return False
        
        session.delete(column)
        session.commit()
        return True

    @staticmethod
    def delete_row_hard(session: Session, row_id: uuid.UUID) -> bool:
        row = session.get(TableRow, row_id)
        if not row:
            return False
        session.delete(row)
        session.commit()
        return True

    @staticmethod
    def search_rows(session: Session, table_id: uuid.UUID, q: str) -> List[TableRow]:
        from sqlalchemy import cast, String
        stmt = select(TableRow).where(
            col(TableRow.table_id) == table_id,
            col(TableRow.is_deleted) == False,
            cast(TableRow.data, String).ilike(f"%{q}%")
        ).limit(20)
        return list(session.exec(stmt).all())
