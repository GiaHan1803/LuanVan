from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String
from app.database import Base


class UserModel(Base):
    __tablename__ = "nguoi_dung"

    id = Column("id", Integer, primary_key=True, index=True, autoincrement=True)
    name = Column("ho_ten", String(191), nullable=False)
    username = Column("ten_dang_nhap", String(191), unique=True, index=True, nullable=False)
    email = Column("email", String(191), unique=True, index=True, nullable=False)
    password = Column("mat_khau", String(191), nullable=False)
    role = Column("vai_tro", String(50), default="USER", nullable=False)
    is_active = Column("dang_hoat_dong", Boolean, default=True, nullable=False)
    avatar = Column("anh_dai_dien", String(255), nullable=True)
    created_at = Column("ngay_tao", DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column("ngay_cap_nhat", DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


class UserLogModel(Base):
    __tablename__ = "nhat_ky_nguoi_dung"

    id = Column("id", Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column("id_nguoi_dung", Integer, ForeignKey("nguoi_dung.id"), nullable=False)
    action = Column("hanh_dong", String(191), nullable=False)
    created_at = Column("ngay_tao", DateTime, default=datetime.utcnow, nullable=False)