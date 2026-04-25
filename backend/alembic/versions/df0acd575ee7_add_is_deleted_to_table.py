"""add_is_deleted_to_table

Revision ID: df0acd575ee7
Revises: a309d9cb28a3
Create Date: 2026-04-25 23:44:34.643088

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
import sqlmodel


# revision identifiers, used by Alembic.
revision: str = 'df0acd575ee7'
down_revision: Union[str, None] = 'a309d9cb28a3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Add column as nullable
    op.add_column('table', sa.Column('is_deleted', sa.Boolean(), nullable=True))
    
    # 2. Seed existing rows
    op.execute("UPDATE \"table\" SET is_deleted = false")
    
    # 3. Set to not null
    op.alter_column('table', 'is_deleted', nullable=False)


def downgrade() -> None:
    op.drop_column('table', 'is_deleted')
