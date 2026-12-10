from sqlalchemy import BigInteger, Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database_learning import Base


class ChuDeModel(Base):
    __tablename__ = "chu_de"

    id = Column("id", BigInteger, primary_key=True, index=True, autoincrement=True)
    name = Column("ten", String(255), nullable=False)
    created_at = Column("ngay_tao", DateTime(timezone=True), server_default=func.now())

    bai_hoc = relationship("BaiHocModel", back_populates="chu_de", cascade="all, delete-orphan")


class BaiHocModel(Base):
    __tablename__ = "bai_hoc"

    id = Column("id", BigInteger, primary_key=True, index=True, autoincrement=True)
    id_chude = Column("id_chu_de", BigInteger, ForeignKey("chu_de.id", ondelete="CASCADE"), nullable=False)
    tieu_de = Column("tieu_de", String(255), nullable=False)
    logo = Column("logo", String(255), nullable=True)
    mo_ta = Column("mo_ta", Text, nullable=True)
    loai_bai_hoc = Column("loai_bai_hoc", String(100), nullable=False)
    created_at = Column("ngay_tao", DateTime(timezone=True), server_default=func.now())

    chu_de = relationship("ChuDeModel", back_populates="bai_hoc")
    tu_vung = relationship("TuVungModel", back_populates="bai_hoc", cascade="all, delete-orphan")
    cong_thuc = relationship("CongThucModel", back_populates="bai_hoc", cascade="all, delete-orphan")
    tien_do = relationship("TienDoBaiHocModel", back_populates="bai_hoc", cascade="all, delete-orphan")


class TuVungModel(Base):
    __tablename__ = "tu_vung"

    id = Column("id", BigInteger, primary_key=True, index=True, autoincrement=True)
    id_baihoc = Column("id_bai_hoc", BigInteger, ForeignKey("bai_hoc.id", ondelete="CASCADE"), nullable=False)
    tiengAnh = Column("tieng_anh", String(255), nullable=False)
    tiengViet = Column("tieng_viet", String(255), nullable=False)
    phienAm = Column("phien_am", String(255), nullable=True)
    hinhAnh_path = Column("duong_dan_hinh_anh", String(255), nullable=True)
    amThanh_path = Column("duong_dan_am_thanh", String(255), nullable=True)
    viDu_tiengAnh = Column("vi_du_tieng_anh", Text, nullable=True)
    dichNghia_tiengViet = Column("dich_nghia_tieng_viet", Text, nullable=True)
    created_at = Column("ngay_tao", DateTime(timezone=True), server_default=func.now())

    bai_hoc = relationship("BaiHocModel", back_populates="tu_vung")


class CongThucModel(Base):
    __tablename__ = "cong_thuc"

    id = Column("id", BigInteger, primary_key=True, index=True, autoincrement=True)
    id_baihoc = Column("id_bai_hoc", BigInteger, ForeignKey("bai_hoc.id", ondelete="CASCADE"), nullable=False)
    tieu_de = Column("tieu_de", String(255), nullable=False)
    phan_tich = Column("phan_tich", Text, nullable=True)
    loai_cong_thuc = Column("loai_cong_thuc", String(100), nullable=False)
    noi_dung = Column("noi_dung", Text, nullable=False)
    created_at = Column("ngay_tao", DateTime(timezone=True), server_default=func.now())

    bai_hoc = relationship("BaiHocModel", back_populates="cong_thuc")
    cau_hoi = relationship("CauHoiModel", back_populates="cong_thuc", cascade="all, delete-orphan")


class CauHoiModel(Base):
    __tablename__ = "cau_hoi"

    id = Column("id", BigInteger, primary_key=True, index=True, autoincrement=True)
    id_congthuc = Column("id_cong_thuc", BigInteger, ForeignKey("cong_thuc.id", ondelete="CASCADE"), nullable=False)
    cau = Column("noi_dung_cau_hoi", Text, nullable=False)
    created_at = Column("ngay_tao", DateTime(timezone=True), server_default=func.now())

    cong_thuc = relationship("CongThucModel", back_populates="cau_hoi")
    lua_chon = relationship("LuaChonModel", back_populates="cau_hoi", cascade="all, delete-orphan")
    tien_do = relationship("TienDoCauHoiModel", back_populates="cau_hoi", cascade="all, delete-orphan")


class LuaChonModel(Base):
    __tablename__ = "lua_chon"

    id = Column("id", BigInteger, primary_key=True, index=True, autoincrement=True)
    id_cauhoi = Column("id_cau_hoi", BigInteger, ForeignKey("cau_hoi.id", ondelete="CASCADE"), nullable=False)
    dap_an = Column("dap_an", Text, nullable=False)
    co_dung_khong = Column("la_dap_an_dung", Boolean, default=False)
    giai_thich = Column("giai_thich", Text, nullable=True)
    created_at = Column("ngay_tao", DateTime(timezone=True), server_default=func.now())

    cau_hoi = relationship("CauHoiModel", back_populates="lua_chon")


class TienDoBaiHocModel(Base):
    __tablename__ = "tien_do_bai_hoc"

    id_user = Column("id_nguoi_dung", BigInteger, primary_key=True, nullable=False)  # Soft link từ User service
    id_bai_hoc = Column("id_bai_hoc", BigInteger, ForeignKey("bai_hoc.id", ondelete="CASCADE"), primary_key=True, nullable=False)
    trang_thai_hoan_thanh = Column("da_hoan_thanh", Boolean, default=False)
    ngay_hoan_thanh = Column("ngay_hoan_thanh", DateTime, nullable=True)
    updated_at = Column("ngay_cap_nhat", DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    bai_hoc = relationship("BaiHocModel", back_populates="tien_do")


class TienDoCauHoiModel(Base):
    __tablename__ = "tien_do_cau_hoi"

    id_user = Column("id_nguoi_dung", BigInteger, primary_key=True, index=True, nullable=False)  # Soft link từ User service
    id_cauhoi = Column("id_cau_hoi", BigInteger, ForeignKey("cau_hoi.id", ondelete="CASCADE"), primary_key=True, nullable=False)
    da_lam_dung = Column("da_lam_dung", Boolean, nullable=False, default=True)
    updated_at = Column("ngay_cap_nhat", DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    cau_hoi = relationship("CauHoiModel", back_populates="tien_do")