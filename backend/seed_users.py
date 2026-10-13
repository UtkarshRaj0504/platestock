import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), ".")))

from app.models.user import User
from app.core.security import get_password_hash
from app.core.config import get_settings
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Set env to load db url
os.environ["DATABASE_URL"] = "postgresql+psycopg://kitchen_user:kitchen_pass_dev@localhost:5432/kitchen_inventory"
settings = get_settings()

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

# Delete existing users just in case
db.query(User).delete()

admin = User(
    name="Admin User",
    email="admin@kitchen.local",
    hashed_password=get_password_hash("admin123dev"),
    role="admin",
    is_active=True
)
db.add(admin)

staff = User(
    name="Staff User",
    email="staff@kitchen.local",
    hashed_password=get_password_hash("staff123dev"),
    role="staff",
    is_active=True
)
db.add(staff)

try:
    db.commit()
    print("Users seeded!")
except Exception as e:
    db.rollback()
    print(f"Error seeding: {e}")

db.close()
