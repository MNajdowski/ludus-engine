import uuid
from pathlib import Path
from typing import List, Optional
from sqlmodel import Session, select
from db.models import Project, ProjectCreate, ProjectUpdate, Folder

class ProjectService:
    @staticmethod
    def create_project(session: Session, project_data: ProjectCreate) -> Project:
        # Create the root folder first
        root_folder = Folder(name="root", parent_id=None)
        session.add(root_folder)
        session.commit()
        session.refresh(root_folder)

        # Create the project linked to that root folder
        new_project = Project(
            name=project_data.name,
            thumbnail_url=project_data.thumbnail_url,
            root_folder_id=root_folder.id
        )
        
        session.add(new_project)
        session.commit()
        session.refresh(new_project)
        return new_project

    @staticmethod
    def get_all_projects(session: Session) -> List[Project]:
        statement = select(Project)
        return session.exec(statement).all()

    @staticmethod
    def get_project(session: Session, project_id: uuid.UUID) -> Optional[Project]:
        return session.get(Project, project_id)

    @staticmethod
    def update_project(session: Session, project_id: uuid.UUID, project_update: ProjectUpdate) -> Optional[Project]:
        db_project = session.get(Project, project_id)
        if not db_project:
            return None

        update_data = project_update.model_dump(exclude_unset=True)
        # Note: root_folder_id is no longer in ProjectUpdate, so it won't be updated here
        for key, value in update_data.items():
            setattr(db_project, key, value)

        session.add(db_project)
        session.commit()
        session.refresh(db_project)
        return db_project

    @staticmethod
    def delete_project(session: Session, project_id: uuid.UUID) -> bool:
        project = session.get(Project, project_id)
        if not project:
            return False
        
        # Cleanup the thumbnail file if it exists
        if project.thumbnail_url:
            try:
                # thumbnail_url is stored as "/uploads/filename.ext"
                file_path = Path(project.thumbnail_url.lstrip("/"))
                if file_path.exists():
                    file_path.unlink()
            except Exception as e:
                # Log error but don't stop the project deletion
                print(f"Failed to delete thumbnail file {project.thumbnail_url}: {e}")

        # Delete from DB (root_folder and its children will be deleted via CASCADE)
        session.delete(project)
        session.commit()
        return True
