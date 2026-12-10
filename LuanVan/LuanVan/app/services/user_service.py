import os
from datetime import datetime, timedelta, timezone
import bcrypt
from dotenv import load_dotenv
from fastapi import HTTPException
import jwt
from sqlalchemy.orm import Session
from app.repositories.user_repository import UserRepository

load_dotenv()

# --- Cấu hình JWT ---
SECRET_KEY = os.getenv("SECRET_KEY", "your-super-secret-key-change-it")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))


# --- Hàm hỗ trợ bảo mật ---
def hash_password(password: str) -> str:
    pwd_bytes = password.encode("utf-8")[:72]
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    pwd_bytes = plain_password.encode("utf-8")[:72]
    return bcrypt.checkpw(pwd_bytes, hashed_password.encode("utf-8"))


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


class UserService:

    @staticmethod
    def _sanitize_user(user):
        return {
            "id": user.id,
            "name": user.name,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "is_active": user.is_active,
            "avatar": user.avatar,
            "created_at": user.created_at,
        }

    @staticmethod
    def register(db: Session, data):
        username_clean = data.username.strip() if data.username else ""
        if not username_clean:
            raise HTTPException(status_code=400, detail="Username không được để trống!")
            
 #kiểm tra xem email hoặc username đã tồn tại trong cơ sở dữ liệu chưa
        existing_user = (
            UserRepository.get_by_username_or_email(db, data.email)
            or UserRepository.get_by_username_or_email(db, username_clean)
        )
       
        if existing_user:
            raise HTTPException(status_code=400, detail="Email hoặc Username đã tồn tại!")

        hashed_password = hash_password(data.password)
        dicebear_url = f"https://api.dicebear.com/10.x/adventurer/svg?seed={username_clean}"

        user_data = {
            "name": data.name,
            "username": username_clean,
            "email": data.email,
            "password": hashed_password,
            "role": "USER",
            "is_active": True,
            "avatar": dicebear_url,
        }

        new_user = UserRepository.create_user(db, user_data)
        return {
            "status": "success",
            "message": "Đăng ký thành công",
            "data": UserService._sanitize_user(new_user),
        }

   # --- CẬP NHẬT TRONG HÀM login() ---
    @staticmethod
    def login(db: Session, data):
        user = UserRepository.get_by_username_or_email(db, data.email)

        if not user or not verify_password(data.password, user.password):
            raise HTTPException(status_code=401, detail="Email hoặc mật khẩu không chính xác")

        if not user.is_active:
            raise HTTPException(status_code=403, detail="Tài khoản của bạn đã bị khóa bởi quản trị viên!")

        # Ghi nhận lịch sử đăng nhập thành công
        UserRepository.create_log(db, user.id, "LOGIN_SUCCESS")

        token_payload = {"sub": str(user.id), "role": user.role}
        access_token = create_access_token(token_payload)

        return {
            "status": "success",
            "message": "Đăng nhập thành công",
            "access_token": access_token,
            "token_type": "bearer",
            "role": user.role,
            "user": UserService._sanitize_user(user),
        }

    # --- THÊM HÀM THỐNG KÊ CHO ADMIN (CHỈ TÍNH ROLE = USER) ---
    @staticmethod
    def get_admin_stats(db: Session):
        users = UserRepository.get_users_by_role(db, "USER")
        user_ids = [u.id for u in users]
        last_login_map = UserRepository.get_last_login_map(db, user_ids)

        now = datetime.utcnow()
        total = len(users)
        active = sum(1 for u in users if u.is_active)
        locked = total - active

        # Tính % tăng trưởng user tháng hiện tại so với tháng trước
        curr_year, curr_month = now.year, now.month
        prev_year = curr_year - 1 if curr_month == 1 else curr_year
        prev_month = 12 if curr_month == 1 else curr_month - 1

        this_month_count = sum(
            1 for u in users
            if u.created_at and u.created_at.year == curr_year and u.created_at.month == curr_month
        )
        prev_month_count = sum(
            1 for u in users
            if u.created_at and u.created_at.year == prev_year and u.created_at.month == prev_month
        )

        if prev_month_count > 0:
            user_growth = round(((this_month_count - prev_month_count) / prev_month_count) * 100)
        elif this_month_count > 0:
            user_growth = 100
        else:
            user_growth = 0

        user_list = []
        for u in users:
            last_login = last_login_map.get(u.id)
            ref_time = last_login or u.created_at
            inactive_days = max(0, (now - ref_time).days) if ref_time else 0

            user_list.append({
                "id": u.id,
                "name": u.name,
                "username": u.username,
                "email": u.email,
                "is_active": u.is_active,
                "avatar": u.avatar,
                "created_at": u.created_at.isoformat() if u.created_at else None,
                "last_login": last_login.isoformat() if last_login else None,
                "inactive_days": inactive_days,
            })

        return {
            "status": "success",
            "data": {
                "summary": {
                    "total": total,
                    "active": active,
                    "locked": locked,
                    "user_growth": user_growth,
                },
                "users": user_list,
            },
        }

    @staticmethod
    def logout(db: Session, user_id: int):
        user = UserRepository.get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")

        UserRepository.create_log(db, user.id, "LOGOUT")
        return {
            "status": "success",
            "message": "Đăng xuất thành công",
        }

    @staticmethod
    def get_all_users(db: Session):
        users = UserRepository.get_all_users(db)
        sanitized_users = [UserService._sanitize_user(u) for u in users]
        return {"status": "success", "data": sanitized_users}
    
    @staticmethod
    def delete_user(db: Session, target_user_id: int, admin_id: int):
        if target_user_id == admin_id:
            raise HTTPException(
                status_code=400,
                detail="Bạn không thể tự xóa tài khoản quản trị của chính mình!",
            )

        user = UserRepository.get_user_by_id(db, target_user_id)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")

        if user.role and user.role.upper() == "ADMIN":
            raise HTTPException(
                status_code=403,
                detail="Không được phép xóa tài khoản của Quản trị viên khác!",
            )

        UserRepository.delete_logs_by_user_id(db, target_user_id)
        UserRepository.delete_user(db, user)

        return {"status": "success", "message": "Đã xóa người dùng thành công"}

    @staticmethod
    def toggle_status(db: Session, user_id: int):
        user = UserRepository.get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")

        user.is_active = not user.is_active
        UserRepository.update_user(db, user)

        action_name = "UNBANNED_BY_ADMIN" if user.is_active else "BANNED_BY_ADMIN"
        UserRepository.create_log(db, user.id, action_name)

        return {
            "status": "success",
            "message": "Cập nhật trạng thái thành công",
            "data": UserService._sanitize_user(user),
        }

    @staticmethod
    def get_user_logs(db: Session, user_id: int):
        logs = UserRepository.get_logs_by_user_id(db, user_id)
        return {"status": "success", "data": logs}


# --- CÁC TÍNH NĂNG CÁ NHÂN DÀNH CHO USER ---

    @staticmethod
    def get_user_profile(db: Session, user_id: int):
        user = UserRepository.get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy thông tin người dùng")

        return {"status": "success", "data": UserService._sanitize_user(user)}

    @staticmethod
    def change_password(db: Session, user_id: int, data):
        user = UserRepository.get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")

        if not verify_password(data.old_password, user.password):
            raise HTTPException(status_code=400, detail="Mật khẩu cũ không chính xác!")

        user.password = hash_password(data.new_password)
        UserRepository.update_user(db, user)
        UserRepository.create_log(db, user.id, "CHANGED_PASSWORD")

        return {"status": "success", "message": "Đổi mật khẩu thành công"}

    @staticmethod
    def update_user_profile(db: Session, user_id: int, data):
        user = UserRepository.get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(status_code=404, detail="Không tìm thấy thông tin người dùng")

        if getattr(data, "name", None) is not None:
            name_clean = data.name.strip()
            if not name_clean:
                raise HTTPException(status_code=400, detail="Họ và tên không được để trống!")
            user.name = name_clean

        if getattr(data, "avatar", None) is not None:
            user.avatar = data.avatar

        UserRepository.update_user(db, user)
        UserRepository.create_log(db, user.id, "UPDATED_PROFILE")

        return {
            "status": "success",
            "message": "Cập nhật thông tin thành công",
            "data": UserService._sanitize_user(user),
        }