from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database_learning import get_learning_db
from dependencies import get_current_admin, get_current_user_id
from schemas.learning_schema import (
    BaiHocCreate,
    BaiHocResponse,
    CauHoiCreate,
    CauHoiResponse,
    ChuDeCreate,
    ChuDeResponse,
    ChuDeUpdate,
    CongThucCreate,
    CongThucResponse,
    LuaChonCreate,
    LuaChonResponse,
    TienDoCauHoiCreate,
    TienDoCauHoiResponse,
    TienDoCauHoiSaveResponse,
    TienDoCreate,
    TienDoResponse,
    TuVungCreate,
    TuVungResponse,
)
from services.learning_service import LearningService
from fastapi import APIRouter, Depends, File, Query, UploadFile
from fastapi.responses import StreamingResponse
from services.learning_import_service import LearningImportService

router = APIRouter(prefix="/api/learning", tags=["Learning Module"])


# ==================== 1. CHỦ ĐỀ (CHU_DE) ====================
@router.get("/chude", response_model=List[ChuDeResponse], summary="Xem danh sách Chủ đề")
def get_all_chu_de(db: Session = Depends(get_learning_db)):
    return LearningService.get_chu_de_list(db)


@router.post("/chude", response_model=ChuDeResponse, summary="Thêm Chủ đề")
def create_chu_de(
    data: ChuDeCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.create_chu_de(db, data)


@router.put("/chude/{id}", response_model=ChuDeResponse, summary="Cập nhật Chủ đề")
def update_chu_de(
    id: int,
    data: ChuDeUpdate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.update_chu_de(db, id, data)


@router.delete("/chude/{id}", summary="Xóa Chủ đề")
def delete_chu_de(
    id: int,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.delete_chu_de(db, id)


# ==================== 2. BÀI HỌC (BAI_HOC) ====================
@router.get("/baihoc", response_model=List[BaiHocResponse], summary="Xem toàn bộ danh sách Bài học")
def get_all_baihoc(db: Session = Depends(get_learning_db)):
    return LearningService.get_all_bai_hoc(db)


@router.get("/baihoc/chude/{id_chude}", response_model=List[BaiHocResponse], summary="Xem danh sách bài học theo Chủ đề")
def get_baihoc_by_chude(id_chude: int, db: Session = Depends(get_learning_db)):
    return LearningService.get_bai_hoc_by_chu_de(db, id_chude)


@router.post("/baihoc", response_model=BaiHocResponse, summary="Thêm Bài học")
def create_baihoc(
    data: BaiHocCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.create_bai_hoc(db, data)


@router.put("/baihoc/{id}", response_model=BaiHocResponse, summary="Cập nhật Bài học")
def update_baihoc(
    id: int,
    data: BaiHocCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.update_bai_hoc(db, id, data)


@router.delete("/baihoc/{id}", summary="Xóa Bài học")
def delete_baihoc(
    id: int,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.delete_bai_hoc(db, id)


# ==================== 3. TỪ VỰNG (TU_VUNG) ====================
@router.get("/tuvung", response_model=List[TuVungResponse], summary="Xem toàn bộ danh sách Từ vựng")
def get_all_tuvung(db: Session = Depends(get_learning_db)):
    return LearningService.get_all_tu_vung(db)


@router.get("/tuvung/search", summary="Tìm kiếm từ vựng theo từ khóa")
def search_tu_vung(keyword: str, db: Session = Depends(get_learning_db)):
    return LearningService.search_tu_vung(db, keyword)


@router.get("/tuvung/baihoc/{id_baihoc}", response_model=List[TuVungResponse], summary="Xem từ vựng theo Bài học")
def get_tuvung_by_baihoc(id_baihoc: int, db: Session = Depends(get_learning_db)):
    return LearningService.get_tu_vung_by_bai_hoc(db, id_baihoc)


@router.post("/tuvung", response_model=TuVungResponse, summary="Thêm Từ vựng")
def create_tuvung(
    data: TuVungCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.create_tu_vung(db, data)


@router.put("/tuvung/{id}", response_model=TuVungResponse, summary="Cập nhật Từ vựng")
def update_tuvung(
    id: int,
    data: TuVungCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.update_tu_vung(db, id, data)


@router.delete("/tuvung/{id}", summary="Xóa Từ vựng")
def delete_tuvung(
    id: int,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.delete_tu_vung(db, id)


# ==================== 4. CÔNG THỨC (CONG_THUC) ====================
@router.get("/congthuc", response_model=List[CongThucResponse], summary="Xem toàn bộ danh sách Công thức")
def get_all_congthuc(db: Session = Depends(get_learning_db)):
    return LearningService.get_all_cong_thuc(db)


@router.get("/congthuc/baihoc/{id_baihoc}", response_model=List[CongThucResponse], summary="Xem công thức theo Bài học")
def get_congthuc_by_baihoc(id_baihoc: int, db: Session = Depends(get_learning_db)):
    return LearningService.get_cong_thuc_by_bai_hoc(db, id_baihoc)


@router.post("/congthuc", response_model=CongThucResponse, summary="Thêm Công thức")
def create_congthuc(
    data: CongThucCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.create_cong_thuc(db, data)


@router.put("/congthuc/{id}", response_model=CongThucResponse, summary="Cập nhật Công thức")
def update_congthuc(
    id: int,
    data: CongThucCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.update_cong_thuc(db, id, data)


@router.delete("/congthuc/{id}", summary="Xóa Công thức")
def delete_cong_thuc(
    id: int,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.delete_cong_thuc(db, id)


# ==================== 5. CÂU HỎI (CAU_HOI) ====================
@router.get("/cauhoi/congthuc/{id_congthuc}", response_model=List[CauHoiResponse], summary="Xem câu hỏi theo Công thức")
def get_cauhoi_by_congthuc(id_congthuc: int, db: Session = Depends(get_learning_db)):
    return LearningService.get_cau_hoi_by_cong_thuc(db, id_congthuc)


@router.post("/cauhoi", response_model=CauHoiResponse, summary="Thêm Câu hỏi")
def create_cauhoi(
    data: CauHoiCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.create_cau_hoi(db, data)


@router.put("/cauhoi/{id}", response_model=CauHoiResponse, summary="Cập nhật Câu hỏi")
def update_cauhoi(
    id: int,
    data: CauHoiCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.update_cau_hoi(db, id, data)


@router.delete("/cauhoi/{id}", summary="Xóa Câu hỏi")
def delete_cauhoi(
    id: int,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.delete_cau_hoi(db, id)


# ==================== 6. LỰA CHỌN (LUA_CHON) ====================
@router.get("/luachon/cauhoi/{id_cauhoi}", response_model=List[LuaChonResponse], summary="Xem lựa chọn đáp án theo Câu hỏi")
def get_luachon_by_cauhoi(id_cauhoi: int, db: Session = Depends(get_learning_db)):
    return LearningService.get_lua_chon_by_cau_hoi(db, id_cauhoi)


@router.post("/luachon", response_model=LuaChonResponse, summary="Thêm Lựa chọn đáp án")
def create_luachon(
    data: LuaChonCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.create_lua_chon(db, data)


@router.put("/luachon/{id}", response_model=LuaChonResponse, summary="Cập nhật Lựa chọn đáp án")
def update_luachon(
    id: int,
    data: LuaChonCreate,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.update_lua_chon(db, id, data)


@router.delete("/luachon/{id}", summary="Xóa Lựa chọn đáp án")
def delete_luachon(
    id: int,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.delete_lua_chon(db, id)


# ==================== 7. TIẾN ĐỘ BÀI HỌC (TIEN_DO_BAI_HOC) ====================
@router.get("/tiendo/me", response_model=List[TienDoResponse], summary="Xem tiến độ học tập của người dùng đang đăng nhập")
def get_my_progress(
    db: Session = Depends(get_learning_db),
    user_id: int = Depends(get_current_user_id),
):
    return LearningService.get_tien_do_by_user(db, user_id)


@router.get("/tiendo/user/{id_user}", response_model=List[TienDoResponse], summary="Xem tiến độ học tập theo User ID")
def get_progress_by_user(
    id_user: int,
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.get_tien_do_by_user(db, id_user)


@router.post("/tiendo", response_model=TienDoResponse, summary="Cập nhật tiến độ hoàn thành bài học (Tự động lấy id_user từ Token)")
def update_tien_do(
    data: TienDoCreate,
    db: Session = Depends(get_learning_db),
    user_id: int = Depends(get_current_user_id),
):
    return LearningService.update_tien_do_bai_hoc(db, user_id, data)


# ==================== 8. TIẾN ĐỘ CÂU HỎI (TIEN_DO_CAU_HOI) ====================
@router.get("/tiendo-cauhoi/me", response_model=List[TienDoCauHoiResponse], summary="Xem danh sách câu hỏi user hiện tại đã làm đúng")
def get_my_question_progress(
    id_baihoc: Optional[int] = Query(default=None, description="Lọc theo ID bài học (tùy chọn)"),
    db: Session = Depends(get_learning_db),
    user_id: int = Depends(get_current_user_id),
):
    return LearningService.get_my_question_progress(db, user_id, id_baihoc)


@router.post("/tiendo-cauhoi", response_model=TienDoCauHoiSaveResponse, summary="Lưu tiến độ câu hỏi (chỉ lưu một chiều khi đúng & tự động hoàn thành bài học)")
def save_question_progress(
    data: TienDoCauHoiCreate,
    db: Session = Depends(get_learning_db),
    user_id: int = Depends(get_current_user_id),
):
    return LearningService.save_question_progress(db, user_id, data)

# ==================== 9. ADMIN STATS ====================
@router.get("/admin/stats", summary="Lấy dữ liệu thống kê tổng quan & tiến độ Learning cho Admin")
def get_learning_admin_stats(
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    return LearningService.get_admin_stats(db)

# ==================== 10. IMPORT EXCEL ====================
@router.get("/import/template/tu-vung", summary="Tải file Excel mẫu Import Từ vựng")
def download_vocab_template(admin_payload: dict = Depends(get_current_admin)):
    stream = LearningImportService.generate_vocab_template()
    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=mau_import_tu_vung_learning.xlsx"},
    )


@router.get("/import/template/ngu-phap", summary="Tải file Excel mẫu Import Ngữ pháp")
def download_grammar_template(admin_payload: dict = Depends(get_current_admin)):
    stream = LearningImportService.generate_grammar_template()
    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=mau_import_ngu_phap_learning.xlsx"},
    )


@router.post("/import/tu-vung", summary="Import Bài học Từ vựng từ file Excel")
async def import_vocab_excel(
    file: UploadFile = File(...),
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    content = await file.read()
    return LearningImportService.import_vocab_excel(db, content)


@router.post("/import/ngu-phap", summary="Import Bài học Ngữ pháp & Mini-Quiz từ file Excel")
async def import_grammar_excel(
    file: UploadFile = File(...),
    db: Session = Depends(get_learning_db),
    admin_payload: dict = Depends(get_current_admin),
):
    content = await file.read()
    return LearningImportService.import_grammar_excel(db, content)