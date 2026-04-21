import uuid
from typing import List
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session
from db.models import Project, ProjectUpdate, ProjectCreate
from db.main import get_session
from api.services.projects import ProjectService

router = APIRouter(prefix="/projects", tags=["Projects"])

@router.post("", response_model=Project)
def create_project(project_data: ProjectCreate, session: Session = Depends(get_session)):
    return ProjectService.create_project(session, project_data)

@router.get("", response_model=List[Project])
def get_all_projects(session: Session = Depends(get_session)):
    return ProjectService.get_all_projects(session)

@router.get("/{project_id}", response_model=Project)
def get_project(project_id: uuid.UUID, session: Session = Depends(get_session)):
    project = ProjectService.get_project(session, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.patch("/{project_id}", response_model=Project)
def update_project(
    project_id: uuid.UUID,
    project_update: ProjectUpdate,
    session: Session = Depends(get_session),
):
    project = ProjectService.update_project(session, project_id, project_update)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.delete("/{project_id}")
def delete_project(project_id: uuid.UUID, session: Session = Depends(get_session)):
    if not ProjectService.delete_project(session, project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted successfully"}
