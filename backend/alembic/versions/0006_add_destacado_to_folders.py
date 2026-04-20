"""
Add destacado to folders

Revision ID: 0006_add_destacado_to_folders
Revises: 0005
Create Date: 2026-04-19 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0006'
down_revision = '0005'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('folders', sa.Column('destacado', sa.Boolean(), nullable=False, server_default=sa.text('false')))


def downgrade():
    op.drop_column('folders', 'destacado')
