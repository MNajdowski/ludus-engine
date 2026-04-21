import uuid
from typing import List
from fastapi import APIRouter, HTTPException, Depends
from sqlmodel import Session
from db.models import Folder, FolderCreate, FolderUpdate
from db.main import get_session
from api.services.folders import FolderService

router = APIRouter(prefix="/folders", tags=["Folders"])

@router.post("", response_model=Folder)
def create_folder(folder_data: FolderCreate, session: Session = Depends(get_session)):
    return FolderService.create_folder(session, folder_data)

@router.get("", response_model=List[Folder])
def get_all_folders(session: Session = Depends(get_session)):
    return FolderService.get_all_folders(session)

@router.get("/{folder_id}", response_model=Folder)
def get_folder(folder_id: uuid.UUID, session: Session = Depends(get_session)):
    folder = FolderService.get_folder(session, folder_id)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
    return folder

@router.patch("/{folder_id}", response_model=Folder)
def update_folder(
    folder_id: uuid.UUID, 
    folder_update: FolderUpdate, 
    session: Session = Depends(get_session)
):
    folder = FolderService.update_folder(session, folder_id, folder_update)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
    return folder

@router.delete("/{folder_id}")
def delete_folder(folder_id: uuid.UUID, session: Session = Depends(get_session)):
    if not FolderService.delete_folder(session, folder_id):
        raise HTTPException(status_code=404, detail="Folder not found")
    return {"message": "Folder deleted successfully"}
