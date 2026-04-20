"""
Add fecha_creacion to folders

Revision ID: 0005_add_fecha_creacion_to_folders
Revises: 0004_add_role_to_users
Create Date: 2026-04-19 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0005'
down_revision = '0004'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('folders', sa.Column('fecha_creacion', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP')))


def downgrade():
    op.drop_column('folders', 'fecha_creacion')
