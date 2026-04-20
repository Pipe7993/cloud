"""create initial tables

Revision ID: 0001_create_initial_tables
Revises: 
Create Date: 2026-04-13
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '0001_create_initial_tables'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('usuario', sa.String(length=128), nullable=False, unique=True),
        sa.Column('password', sa.String(length=256), nullable=False),
        sa.Column('fecha_creacion', sa.DateTime(timezone=True), server_default=sa.text('now()')),
    )

    op.create_table(
        'folders',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('nombre', sa.String(length=256), nullable=False),
        sa.Column('id_usuario', sa.Integer(), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('id_carpeta_padre', sa.Integer(), sa.ForeignKey('folders.id'), nullable=True),
    )

    op.create_table(
        'files',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('nombre', sa.String(length=512), nullable=False),
        sa.Column('ruta', sa.String(length=2048), nullable=False),
        sa.Column('tipo', sa.String(length=128), nullable=True),
        sa.Column('tamano', sa.BigInteger(), nullable=False),
        sa.Column('fecha_subida', sa.DateTime(timezone=True), server_default=sa.text('now()')),
        sa.Column('id_usuario', sa.Integer(), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
    )


def downgrade():
    op.drop_table('files')
    op.drop_table('folders')
    op.drop_table('users')
