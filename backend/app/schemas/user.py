from typing import Optional
from pydantic import BaseModel
from datetime import datetime
from app.models.user import Role

# Shared properties
class UserBase(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[Role] = Role.STAFF

# Properties to receive via API on creation
class UserCreate(UserBase):
    name: str
    email: str
    password: str

# Properties to receive via API on update
class UserUpdate(UserBase):
    password: Optional[str] = None

# Properties shared by models stored in DB
class UserInDBBase(UserBase):
    id: Optional[int] = None
    is_active: bool = True
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Properties to return to client
class User(UserInDBBase):
    pass

# Properties stored in DB
class UserInDB(UserInDBBase):
    hashed_password: str

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
