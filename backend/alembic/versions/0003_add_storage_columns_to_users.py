"""
Add almacenamiento_usado and almacenamiento_limite to users

Revision ID: 0003_add_storage_columns_to_users
Revises: 0002_add_id_carpeta_to_files
Create Date: 2026-04-13 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0003'
down_revision = '0002_add_id_carpeta_to_files'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('users', sa.Column('almacenamiento_usado', sa.BigInteger(), nullable=False, server_default='0'))
    op.add_column('users', sa.Column('almacenamiento_limite', sa.BigInteger(), nullable=False, server_default=str(100 * 1024 * 1024 * 1024)))


def downgrade():
    op.drop_column('users', 'almacenamiento_limite')
    op.drop_column('users', 'almacenamiento_usado')
