"""Make almacenamiento_limite nullable

Revision ID: 0004_make_storage_nullable
Revises: 0003_add_storage_columns_to_users
Create Date: 2026-04-20 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0007'
down_revision = '0006'
branch_labels = None
depends_on = None


def upgrade():
    # Allow NULL for almacenamiento_limite to represent "unlimited"
    op.alter_column('users', 'almacenamiento_limite', existing_type=sa.BigInteger(), nullable=True, server_default=None)


def downgrade():
    # Revert to non-null with a default of 100GB
    op.alter_column('users', 'almacenamiento_limite', existing_type=sa.BigInteger(), nullable=False, server_default=str(100 * 1024 * 1024 * 1024))
