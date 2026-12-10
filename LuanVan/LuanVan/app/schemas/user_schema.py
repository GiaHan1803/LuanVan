from typing import Optional
from pydantic import BaseModel, Field, EmailStr


class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=191)
    username: str = Field(min_length=3, max_length=191)
    email: EmailStr
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: str  # Hỗ trợ truyền cả email hoặc username
    password: str


class UserProfileUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=191)
    username: Optional[str] = Field(default=None, min_length=3, max_length=191)
    email: Optional[EmailStr] = None


class ChangePasswordRequest(BaseModel):
    old_password: str = Field(description="Mật khẩu hiện tại")
    new_password: str = Field(min_length=6, description="Mật khẩu mới (tối thiểu 6 ký tự)")