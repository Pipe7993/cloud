"""add id_carpeta to files

Revision ID: 0002_add_id_carpeta_to_files
Revises: 0001_create_initial_tables
Create Date: 2026-04-13
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0002_add_id_carpeta_to_files'
down_revision = '0001_create_initial_tables'
branch_labels = None
depends_on = None


def upgrade():
    # Add nullable id_carpeta column
    op.add_column('files', sa.Column('id_carpeta', sa.Integer(), nullable=True))
    # Create foreign key constraint to folders.id
    op.create_foreign_key('fk_files_id_carpeta_folders', 'files', 'folders', ['id_carpeta'], ['id'])


def downgrade():
    op.drop_constraint('fk_files_id_carpeta_folders', 'files', type_='foreignkey')
    op.drop_column('files', 'id_carpeta')
