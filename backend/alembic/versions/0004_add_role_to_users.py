"""
Add rol column to users

Revision ID: 0004_add_role_to_users
Revises: 0003
Create Date: 2026-04-19 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0004'
down_revision = '0003'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('users', sa.Column('rol', sa.String(length=20), nullable=False, server_default='usuario'))


def downgrade():
    op.drop_column('users', 'rol')
