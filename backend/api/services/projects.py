import uuid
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
