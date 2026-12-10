from datetime import datetime
from typing import Literal,Optional
from pydantic import BaseModel

LoaiBaiHoc = Literal["tu_vung", "ngu_phap"]
# --- 1. CHỦ ĐỀ ---
class ChuDeBase(BaseModel):
    name: str


class ChuDeCreate(ChuDeBase):
    pass


class ChuDeUpdate(BaseModel):
    name: Optional[str] = None


class ChuDeResponse(ChuDeBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- 2. BÀI HỌC ---
class BaiHocBase(BaseModel):
    id_chude: int
    tieu_de: str
    logo: Optional[str] = None
    mo_ta: Optional[str] = None
    loai_bai_hoc: LoaiBaiHoc


class BaiHocCreate(BaiHocBase):
    pass


class BaiHocResponse(BaiHocBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- 3. TỪ VỰNG ---
class TuVungBase(BaseModel):
    id_baihoc: int
    tiengAnh: str
    tiengViet: str
    phienAm: Optional[str] = None
    hinhAnh_path: Optional[str] = None
    amThanh_path: Optional[str] = None
    viDu_tiengAnh: Optional[str] = None
    dichNghia_tiengViet: Optional[str] = None


class TuVungCreate(TuVungBase):
    pass


class TuVungResponse(TuVungBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- 4. CÔNG THỨC ---
class CongThucBase(BaseModel):
    id_baihoc: int
    tieu_de: str
    phan_tich: Optional[str] = None
    loai_cong_thuc: str
    noi_dung: str


class CongThucCreate(CongThucBase):
    pass


class CongThucResponse(CongThucBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- 5. CÂU HỎI ---
class CauHoiBase(BaseModel):
    id_congthuc: int
    cau: str


class CauHoiCreate(CauHoiBase):
    pass


class CauHoiResponse(CauHoiBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- 6. LỰA CHỌN ---
class LuaChonBase(BaseModel):
    id_cauhoi: int
    dap_an: str
    co_dung_khong: bool = False
    giai_thich: Optional[str] = None


class LuaChonCreate(LuaChonBase):
    pass


class LuaChonResponse(LuaChonBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- 7. TIẾN ĐỘ BÀI HỌC ---
class TienDoBase(BaseModel):
    id_bai_hoc: int
    trang_thai_hoan_thanh: bool = False


class TienDoCreate(TienDoBase):
    pass


class TienDoResponse(TienDoBase):
    id_user: int
    id_bai_hoc: int
    trang_thai_hoan_thanh: bool

    class Config:
        from_attributes = True


# --- 8. TIẾN ĐỘ CÂU HỎI ---
class TienDoCauHoiCreate(BaseModel):
    id_cauhoi: int
    da_lam_dung: bool = True


class TienDoCauHoiResponse(BaseModel):
    id_user: int
    id_cauhoi: int
    da_lam_dung: bool
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TienDoCauHoiSaveResponse(TienDoCauHoiResponse):
    id_bai_hoc: Optional[int] = None
    lesson_completed: bool = False