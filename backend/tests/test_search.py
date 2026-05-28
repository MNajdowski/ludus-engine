import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session
import uuid

def test_search_rows_by_content(client: TestClient, session: Session):
    # 1. Setup: Create Table and some Rows
    project_resp = client.post("/projects", json={"name": "P1"})
    root_folder_id = project_resp.json()["root_folder_id"]
    
    file_resp = client.post("/files", json={
        "name": "S1", "resource_type": "table_sheet", "folder_id": root_folder_id
    })
    file_id = file_resp.json()["id"]
    
    table_resp = client.post("/tables", json={
        "name": "T1", "file_id": file_id, "origin_x": 0, "origin_y": 0,
        "columns": [{"text": "Name", "type": "string"}]
    })
    table_id = table_resp.json()["table"]["id"]
    
    # Create rows with searchable data
    client.post("/rows", json={"table_id": table_id, "data": {"name": "Warrior"}})
    client.post("/rows", json={"table_id": table_id, "data": {"name": "Mage"}})
    client.post("/rows", json={"table_id": table_id, "data": {"name": "Archer"}})

    # 2. Act: Search for "War"
    response = client.get(f"/tables/{table_id}/rows/search", params={"q": "War"})
    
    # 3. Assert
    assert response.status_code == 200
    results = response.json()
    assert len(results) == 1
    assert results[0]["data"]["name"] == "Warrior"
