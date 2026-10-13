from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.user import User
from app.core.config import get_settings
import os

# Set env to load db url
os.environ["DATABASE_URL"] = "postgresql+psycopg://kitchen_user:kitchen_pass_dev@localhost:5432/kitchen_inventory"
settings = get_settings()

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

users = db.query(User).all()
for u in users:
    print(f"User: {u.email}, Role: {u.role}")

db.close()
