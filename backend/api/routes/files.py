import uuid
from typing import List
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session
from db.models import File, FileCreate, FileUpdate
from db.main import get_session
from api.services.files import FileService

router = APIRouter(prefix="/files", tags=["Files"])

@router.post("", response_model=File)
def create_file(file_data: FileCreate, session: Session = Depends(get_session)):
    return FileService.create_file(session, file_data)

@router.get("", response_model=List[File])
def get_all_files(session: Session = Depends(get_session)):
    return FileService.get_all_files(session)

@router.get("/{file_id}", response_model=File)
def get_file(file_id: uuid.UUID, session: Session = Depends(get_session)):
    file = FileService.get_file(session, file_id)
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    return file

@router.patch("/{file_id}", response_model=File)
def update_file(
    file_id: uuid.UUID, 
    file_update: FileUpdate, 
    session: Session = Depends(get_session)
):
    file = FileService.update_file(session, file_id, file_update)
    if not file:
        raise HTTPException(status_code=404, detail="File not found")
    return file

@router.delete("/{file_id}")
def delete_file(file_id: uuid.UUID, session: Session = Depends(get_session)):
    if not FileService.delete_file(session, file_id):
        raise HTTPException(status_code=404, detail="File not found")
    return {"message": "File deleted successfully"}
