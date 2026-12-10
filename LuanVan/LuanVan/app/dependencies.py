import os
from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
import jwt


load_dotenv()

import os
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

SECRET_KEY = os.getenv("SECRET_KEY", "your-super-secret-key-change-it")
ALGORITHM = os.getenv("ALGORITHM", "HS256")

# Dùng HTTPBearer để Swagger hiện ô nhập chuỗi token trực tiếp
security = HTTPBearer()

def get_current_user_payload(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Giải mã token từ Header 'Authorization: Bearer <token>', trả về payload nếu hợp lệ"""
    token = credentials.credentials # Lấy chuỗi token sau chữ Bearer
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token đã hết hạn, vui lòng đăng nhập lại"
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token không hợp lệ"
        )

def get_current_admin(payload: dict = Depends(get_current_user_payload)):
    """Kiểm tra role admin từ token (Stateless)"""
    role = payload.get("role")
    if not role or role.lower() != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Bạn không có quyền truy cập (Yêu cầu quyền Admin)!"
        )
    return payload

def get_current_user_id(payload: dict = Depends(get_current_user_payload)) -> int:
    """Giải mã lấy user_id từ claim 'sub' trong JWT Token"""
    user_id_str = payload.get("sub")
    if not user_id_str:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token không chứa thông tin định danh người dùng"
        )
    return int(user_id_str)