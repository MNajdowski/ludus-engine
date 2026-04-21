import uuid
from typing import List, Optional
from sqlmodel import Session, select
from db.models import Folder, FolderCreate, FolderUpdate

class FolderService:
    @staticmethod
    def create_folder(session: Session, folder_data: FolderCreate) -> Folder:
        new_folder = Folder.model_validate(folder_data)
        session.add(new_folder)
        session.commit()
        session.refresh(new_folder)
        return new_folder

    @staticmethod
    def get_all_folders(session: Session) -> List[Folder]:
        statement = select(Folder)
        return session.exec(statement).all()

    @staticmethod
    def get_folder(session: Session, folder_id: uuid.UUID) -> Optional[Folder]:
        return session.get(Folder, folder_id)

    @staticmethod
    def update_folder(session: Session, folder_id: uuid.UUID, folder_update: FolderUpdate) -> Optional[Folder]:
        db_folder = session.get(Folder, folder_id)
        if not db_folder:
            return None

        update_data = folder_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_folder, key, value)

        session.add(db_folder)
        session.commit()
        session.refresh(db_folder)
        return db_folder

    @staticmethod
    def delete_folder(session: Session, folder_id: uuid.UUID) -> bool:
        folder = session.get(Folder, folder_id)
        if not folder:
            return False
        session.delete(folder)
        session.commit()
        return True
