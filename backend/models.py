from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    email: EmailStr

class Token(BaseModel):
    access_token: str
    token_type: str

class AlertModel(BaseModel):
    id: str
    type: str  # e.g., 'shoplifting', 'weapon'
    confidence: float
    timestamp: datetime
    image_path: Optional[str] = None
    notified: bool = False

class AlertSettings(BaseModel):
    target_email: EmailStr
    target_phone: str
