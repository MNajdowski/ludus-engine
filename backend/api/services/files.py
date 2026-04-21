import uuid
from typing import List, Optional
from sqlmodel import Session, select
from db.models import File, FileCreate, FileUpdate

class FileService:
    @staticmethod
    def create_file(session: Session, file_data: FileCreate) -> File:
        # Convert to model and ensure enum values are strings
        new_file = File.model_validate(file_data)
        if hasattr(new_file.resource_type, "value"):
            new_file.resource_type = new_file.resource_type.value

        session.add(new_file)
        session.commit()
        session.refresh(new_file)

        return new_file


    @staticmethod
    def get_all_files(session: Session) -> List[File]:
        statement = select(File)
        return session.exec(statement).all()

    @staticmethod
    def get_file(session: Session, file_id: uuid.UUID) -> Optional[File]:
        return session.get(File, file_id)

    @staticmethod
    def update_file(session: Session, file_id: uuid.UUID, file_update: FileUpdate) -> Optional[File]:
        db_file = session.get(File, file_id)
        if not db_file:
            return None

        update_data = file_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_file, key, value)

        session.add(db_file)
        session.commit()
        session.refresh(db_file)
        return db_file

    @staticmethod
    def delete_file(session: Session, file_id: uuid.UUID) -> bool:
        file = session.get(File, file_id)
        if not file:
            return False
        session.delete(file)
        session.commit()
        return True
