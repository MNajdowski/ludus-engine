import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, select
from db.models import TableRow

def test_bulk_update_row_order(client: TestClient, session: Session):
    # 1. Setup: Create Project -> File -> Table
    project_resp = client.post("/projects", json={"name": "Test Project"})
    root_folder_id = project_resp.json()["root_folder_id"]
    
    file_resp = client.post("/files", json={
        "name": "Test Sheet",
        "resource_type": "table_sheet",
        "folder_id": root_folder_id
    })
    file_id = file_resp.json()["id"]
    
    table_resp = client.post("/tables", json={
        "name": "Test Table",
        "file_id": file_id,
        "origin_x": 0,
        "origin_y": 0,
        "columns": [{"text": "Name", "type": "string"}]
    })
    table_id = table_resp.json()["table"]["id"]
    
    # Table creation creates one empty row by default (order_id=0)
    # Let's add another row
    client.post("/rows", json={
        "table_id": table_id,
        "order_id": 1,
        "data": {"name": "Row 2"}
    })
    
    # Verify we have 2 rows
    import uuid
    table_uuid = uuid.UUID(table_id)
    rows_before = session.exec(select(TableRow).where(TableRow.table_id == table_uuid).order_by(TableRow.order_id)).all()
    assert len(rows_before) == 2
    row0_id = rows_before[0].id
    row1_id = rows_before[1].id
    
    # 2. Act: Bulk update to swap order
    # This should fail because order_id is not yet in TableRowBulkUpdate schema
    response = client.patch(f"/tables/{table_id}/rows/bulk", json=[
        {"id": str(row0_id), "data": {}, "order_id": 1},
        {"id": str(row1_id), "data": {}, "order_id": 0}
    ])
    
    assert response.status_code == 200
    
    # 3. Assert: Verify order is swapped in DB
    session.expire_all() # Ensure we get fresh data
    rows_after = session.exec(select(TableRow).where(TableRow.table_id == table_uuid).order_by(TableRow.order_id)).all()
    
    assert rows_after[0].id == row1_id
    assert rows_after[1].id == row0_id
    assert rows_after[0].order_id == 0
    assert rows_after[1].order_id == 1
