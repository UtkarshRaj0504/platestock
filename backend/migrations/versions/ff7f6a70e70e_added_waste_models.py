"""added_waste_models

Revision ID: ff7f6a70e70e
Revises: 8b05fb6ccab1
Create Date: 2026-10-11 23:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'ff7f6a70e70e'
down_revision = '8b05fb6ccab1'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table('waste_records',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('batch_id', sa.Integer(), nullable=False),
    sa.Column('quantity', sa.Float(), nullable=False),
    sa.Column('reason', sa.Enum('SPOILED', 'EXPIRED', 'DAMAGED', 'OTHER', name='wastereason'), nullable=False),
    sa.Column('recorded_at', sa.DateTime(), server_default=sa.text('now()'), nullable=True),
    sa.Column('notes', sa.String(), nullable=True),
    sa.ForeignKeyConstraint(['batch_id'], ['ingredient_batches.id'], ),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_waste_records_id'), 'waste_records', ['id'], unique=False)

    op.create_table('waste_risk_assessments',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('ingredient_id', sa.Integer(), nullable=False),
    sa.Column('risk_level', sa.Enum('LOW', 'MEDIUM', 'HIGH', name='risklevel'), nullable=False),
    sa.Column('assessed_at', sa.DateTime(), server_default=sa.text('now()'), nullable=True),
    sa.Column('notes', sa.String(), nullable=True),
    sa.ForeignKeyConstraint(['ingredient_id'], ['ingredients.id'], ),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_waste_risk_assessments_id'), 'waste_risk_assessments', ['id'], unique=False)


def downgrade():
    op.drop_index(op.f('ix_waste_risk_assessments_id'), table_name='waste_risk_assessments')
    op.drop_table('waste_risk_assessments')
    op.drop_index(op.f('ix_waste_records_id'), table_name='waste_records')
    op.drop_table('waste_records')
