from fastapi import APIRouter, Depends, HTTPException, Path, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_admin, get_current_user_id
from app.models.user_model import UserLogModel, UserModel
from app.schemas.user_schema import (
    ChangePasswordRequest,
    UserLogin,
    UserProfileUpdate,
    UserRegister,
)
from app.services.user_service import UserService

router = APIRouter(prefix="/api/auth", tags=["Authentication & Admin Management"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegister, db: Session = Depends(get_db)):
    return UserService.register(db, user_data)


@router.post("/login", status_code=status.HTTP_200_OK)
async def login(credentials: UserLogin, db: Session = Depends(get_db)):
    return UserService.login(db, credentials)


@router.post("/logout", status_code=status.HTTP_200_OK)
async def logout(
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    return UserService.logout(db, user_id)


# --- ADMIN ---

@router.get("/admin/users", status_code=status.HTTP_200_OK)
async def admin_get_users(
    db: Session = Depends(get_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return UserService.get_all_users(db)


@router.delete("/admin/users/{id}", status_code=status.HTTP_200_OK)
async def admin_delete_user(
    id: int = Path(gt=0),
    db: Session = Depends(get_db),
    admin_payload: dict = Depends(get_current_admin),
):
    admin_id = int(admin_payload.get("sub"))
    return UserService.delete_user(db, id, admin_id)


@router.put("/admin/users/{id}/toggle-status", status_code=status.HTTP_200_OK)
async def toggle_status(
    id: int = Path(gt=0),       #bắt buộc id >0
    db: Session = Depends(get_db),
    admin_payload: dict = Depends(get_current_admin),
):
    admin_id = int(admin_payload.get("sub"))

    if id == admin_id:
        raise HTTPException(status_code=400, detail="Bạn không thể tự khóa tài khoản của chính mình!")

    user = db.query(UserModel).filter(UserModel.id == id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")

    if user.role and user.role.upper() == "ADMIN":
        raise HTTPException(status_code=403, detail="Không được phép khóa tài khoản của Quản trị viên khác!")

    return UserService.toggle_status(db, id)


@router.get("/admin/users/{id}/logs", status_code=status.HTTP_200_OK)
async def get_user_logs(
    id: int = Path(gt=0),
    db: Session = Depends(get_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return UserService.get_user_logs(db, id)

@router.get("/admin/stats", status_code=status.HTTP_200_OK)
async def admin_get_stats(
    db: Session = Depends(get_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return UserService.get_admin_stats(db)

# --- USER ---

@router.get("/user/profile", status_code=status.HTTP_200_OK)
async def get_my_profile(
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    return UserService.get_user_profile(db, user_id)


@router.put("/user/profile", status_code=status.HTTP_200_OK)
async def update_my_profile(
    profile_data: UserProfileUpdate,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    return UserService.update_user_profile(db, user_id, profile_data)


@router.put("/user/change-password", status_code=status.HTTP_200_OK)
async def change_my_password(
    pwd_data: ChangePasswordRequest,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    return UserService.change_password(db, user_id, pwd_data)