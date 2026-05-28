import uuid
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, Query
from sqlmodel import Session
from db.models import Table, TableCreate, TableUpdate, TableColumn, TableColumnUpdate, TableRow, TableRowCreate, TableRowUpdate, TableRowBulkUpdate, TableFullData
from db.main import get_session
from api.services.tables import TableService

router = APIRouter(tags=["Tables"])

@router.post("/tables", response_model=TableFullData)
def create_table(table_data: TableCreate, session: Session = Depends(get_session)):
    new_table = TableService.create_table(session, table_data)
    return TableService.get_table_data(session, new_table.id)

@router.patch("/tables/{table_id}", response_model=Table)
def update_table(
    table_id: uuid.UUID, 
    table_update: TableUpdate, 
    session: Session = Depends(get_session)
):
    table = TableService.update_table(session, table_id, table_update)
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
    return table

@router.delete("/tables/{table_id}")
def delete_table(table_id: uuid.UUID, session: Session = Depends(get_session)):
    if not TableService.delete_table(session, table_id):
        raise HTTPException(status_code=404, detail="Table not found")
    return {"message": "Table deleted successfully"}

@router.get("/tables", response_model=List[TableFullData])
def get_tables(sheet_id: uuid.UUID = Query(...), session: Session = Depends(get_session)):
    return TableService.get_tables_by_sheet(session, sheet_id)

@router.get("/tables/{table_id}/data", response_model=TableFullData)
def get_table_data(table_id: uuid.UUID, session: Session = Depends(get_session)):
    data = TableService.get_table_data(session, table_id)
    if not data:
        raise HTTPException(status_code=404, detail="Table not found")
    return data

@router.get("/tables/{table_id}/rows/search", response_model=List[TableRow])
def search_rows(
    table_id: uuid.UUID, 
    q: str = Query(...), 
    session: Session = Depends(get_session)
):
    return TableService.search_rows(session, table_id, q)

@router.patch("/tables/{table_id}/rows/bulk")
def bulk_update_rows(
    table_id: uuid.UUID, 
    updates: List[TableRowBulkUpdate], 
    session: Session = Depends(get_session)
):
    if not TableService.bulk_update_rows(session, table_id, updates):
        raise HTTPException(status_code=404, detail="One or more rows not found")
    return {"message": "Rows updated successfully"}

@router.patch("/columns/{column_id}", response_model=TableColumn)
def update_column(
    column_id: uuid.UUID, 
    column_update: TableColumnUpdate, 
    session: Session = Depends(get_session)
):
    column = TableService.update_column(session, column_id, column_update)
    if not column:
        raise HTTPException(status_code=404, detail="Column not found")
    return column

@router.delete("/columns/{column_id}")
def delete_column(column_id: uuid.UUID, session: Session = Depends(get_session)):
    if not TableService.delete_column_hard(session, column_id):
        raise HTTPException(status_code=404, detail="Column not found")
    return {"message": "Column deleted successfully"}

@router.get("/rows/{row_id}", response_model=TableRow)
def get_row(row_id: uuid.UUID, session: Session = Depends(get_session)):
    row = TableService.get_row(session, row_id)
    if not row:
        raise HTTPException(status_code=404, detail="Row not found")
    return row

@router.post("/rows", response_model=TableRow)
def create_row(row_data: TableRowCreate, session: Session = Depends(get_session)):
    return TableService.create_row(session, row_data)

@router.patch("/rows/{row_id}", response_model=TableRow)
def update_row(
    row_id: uuid.UUID, 
    row_update: TableRowUpdate, 
    session: Session = Depends(get_session)
):
    row = TableService.update_row(session, row_id, row_update)
    if not row:
        raise HTTPException(status_code=404, detail="Row not found")
    return row

@router.delete("/rows/{row_id}")
def delete_row(row_id: uuid.UUID, session: Session = Depends(get_session)):
    if not TableService.delete_row_hard(session, row_id):
        raise HTTPException(status_code=404, detail="Row not found")
    return {"message": "Row deleted successfully"}
