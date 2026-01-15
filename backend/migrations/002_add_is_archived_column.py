
from alembic import op
import sqlalchemy as sa

def upgrade():
    op.add_column('projects', sa.Column('is_archived', sa.Boolean(), nullable=False, server_default='false'))

def downgrade():
    op.drop_column('projects', 'is_archived')
