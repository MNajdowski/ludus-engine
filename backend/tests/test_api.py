import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session

def test_create_project(client: TestClient):
    response = client.post("/projects", json={"name": "Test Project"})
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Test Project"
    assert "id" in data
    assert "root_folder_id" in data

def test_create_folder(client: TestClient):
    # First create a project to get a root folder
    project_resp = client.post("/projects", json={"name": "P1"})
    root_folder_id = project_resp.json()["root_folder_id"]

    # Create subfolder
    response = client.post("/folders", json={
        "name": "Subfolder",
        "parent_id": root_folder_id
    })
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Subfolder"
    assert data["parent_id"] == root_folder_id

def test_create_file_dashboard(client: TestClient):
    project_resp = client.post("/projects", json={"name": "P1"})
    root_folder_id = project_resp.json()["root_folder_id"]

    # Create a Dashboard file
    response = client.post("/files", json={
        "name": "My Dashboard",
        "resource_type": "dashboard",
        "folder_id": root_folder_id
    })
    assert response.status_code == 200
    file_data = response.json()
    assert file_data["resource_type"] == "dashboard"
    assert file_data["name"] == "My Dashboard"
