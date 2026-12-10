from typing import Optional
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models.learning_models import TienDoBaiHocModel, TienDoCauHoiModel
from repositories.learning_repository import LearningRepository
from schemas.learning_schema import (
    BaiHocCreate,
    CauHoiCreate,
    ChuDeCreate,
    ChuDeUpdate,
    CongThucCreate,
    LuaChonCreate,
    TienDoCauHoiCreate,
    TienDoCauHoiSaveResponse,
    TienDoCreate,
    TuVungCreate,
)
from datetime import datetime, timezone

class LearningService:
    # --- CHỦ ĐỀ ---
    @staticmethod
    def get_chu_de_list(db: Session):
        return LearningRepository.get_all_chu_de(db)

    @staticmethod
    def create_chu_de(db: Session, data: ChuDeCreate):
        return LearningRepository.create_chu_de(db, data)

    @staticmethod
    def update_chu_de(db: Session, chu_de_id: int, data: ChuDeUpdate):
        updated = LearningRepository.update_chu_de(db, chu_de_id, data)
        if not updated:
            raise HTTPException(status_code=404, detail="Không tìm thấy chủ đề")
        return updated

    @staticmethod
    def delete_chu_de(db: Session, chu_de_id: int):
        success = LearningRepository.delete_chu_de(db, chu_de_id)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy chủ đề")
        return {"message": "Đã xóa chủ đề thành công"}

    # --- BÀI HỌC ---
    @staticmethod
    def get_all_bai_hoc(db: Session):
        return LearningRepository.get_all_bai_hoc(db)

    @staticmethod
    def get_bai_hoc_by_chu_de(db: Session, id_chude: int):
        return LearningRepository.get_bai_hoc_by_chu_de(db, id_chude)

    @staticmethod
    def create_bai_hoc(db: Session, data: BaiHocCreate):
        return LearningRepository.create_bai_hoc(db, data)

    @staticmethod
    def update_bai_hoc(db: Session, bai_hoc_id: int, data: BaiHocCreate):
        updated = LearningRepository.update_bai_hoc(db, bai_hoc_id, data)
        if not updated:
            raise HTTPException(status_code=404, detail="Không tìm thấy bài học")
        return updated

    @staticmethod
    def delete_bai_hoc(db: Session, bai_hoc_id: int):
        success = LearningRepository.delete_bai_hoc(db, bai_hoc_id)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy bài học")
        return {"message": "Đã xóa bài học thành công"}

    # --- TỪ VỰNG ---
    @staticmethod
    def get_all_tu_vung(db: Session):
        return LearningRepository.get_all_tu_vung(db)

    @staticmethod
    def search_tu_vung(db: Session, keyword: str):
        return LearningRepository.search_tu_vung(db, keyword)

    @staticmethod
    def get_tu_vung_by_bai_hoc(db: Session, id_baihoc: int):
        return LearningRepository.get_tu_vung_by_bai_hoc(db, id_baihoc)

    @staticmethod
    def create_tu_vung(db: Session, data: TuVungCreate):
        return LearningRepository.create_tu_vung(db, data)

    @staticmethod
    def update_tu_vung(db: Session, tu_vung_id: int, data: TuVungCreate):
        updated = LearningRepository.update_tu_vung(db, tu_vung_id, data)
        if not updated:
            raise HTTPException(status_code=404, detail="Không tìm thấy từ vựng")
        return updated

    @staticmethod
    def delete_tu_vung(db: Session, tu_vung_id: int):
        success = LearningRepository.delete_tu_vung(db, tu_vung_id)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy từ vựng")
        return {"message": "Đã xóa từ vựng thành công"}

    # --- CÔNG THỨC ---
    @staticmethod
    def get_all_cong_thuc(db: Session):
        return LearningRepository.get_all_cong_thuc(db)

    @staticmethod
    def get_cong_thuc_by_bai_hoc(db: Session, id_baihoc: int):
        return LearningRepository.get_cong_thuc_by_bai_hoc(db, id_baihoc)

    @staticmethod
    def create_cong_thuc(db: Session, data: CongThucCreate):
        return LearningRepository.create_cong_thuc(db, data)

    @staticmethod
    def update_cong_thuc(db: Session, cong_thuc_id: int, data: CongThucCreate):
        updated = LearningRepository.update_cong_thuc(db, cong_thuc_id, data)
        if not updated:
            raise HTTPException(status_code=404, detail="Không tìm thấy công thức")
        return updated

    @staticmethod
    def delete_cong_thuc(db: Session, cong_thuc_id: int):
        success = LearningRepository.delete_cong_thuc(db, cong_thuc_id)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy công thức")
        return {"message": "Đã xóa công thức thành công"}

    # --- CÂU HỎI ---
    @staticmethod
    def get_cau_hoi_by_cong_thuc(db: Session, id_congthuc: int):
        return LearningRepository.get_cau_hoi_by_cong_thuc(db, id_congthuc)

    @staticmethod
    def create_cau_hoi(db: Session, data: CauHoiCreate):
        return LearningRepository.create_cau_hoi(db, data)

    @staticmethod
    def update_cau_hoi(db: Session, cau_hoi_id: int, data: CauHoiCreate):
        updated = LearningRepository.update_cau_hoi(db, cau_hoi_id, data)
        if not updated:
            raise HTTPException(status_code=404, detail="Không tìm thấy câu hỏi")
        return updated

    @staticmethod
    def delete_cau_hoi(db: Session, cau_hoi_id: int):
        success = LearningRepository.delete_cau_hoi(db, cau_hoi_id)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy câu hỏi")
        return {"message": "Đã xóa câu hỏi thành công"}

    # --- LỰA CHỌN ---
    @staticmethod
    def get_lua_chon_by_cau_hoi(db: Session, id_cauhoi: int):
        return LearningRepository.get_lua_chon_by_cau_hoi(db, id_cauhoi)

    @staticmethod
    def create_lua_chon(db: Session, data: LuaChonCreate):
        return LearningRepository.create_lua_chon(db, data)

    @staticmethod
    def update_lua_chon(db: Session, lua_chon_id: int, data: LuaChonCreate):
        updated = LearningRepository.update_lua_chon(db, lua_chon_id, data)
        if not updated:
            raise HTTPException(status_code=404, detail="Không tìm thấy lựa chọn")
        return updated

    @staticmethod
    def delete_lua_chon(db: Session, lua_chon_id: int):
        success = LearningRepository.delete_lua_chon(db, lua_chon_id)
        if not success:
            raise HTTPException(status_code=404, detail="Không tìm thấy lựa chọn")
        return {"message": "Đã xóa lựa chọn thành công"}

    # --- TIẾN ĐỘ BÀI HỌC ---
    @staticmethod
    def get_tien_do_by_user(db: Session, id_user: int):
        return LearningRepository.get_tien_do_by_user(db, id_user)

    @staticmethod
    def update_tien_do_bai_hoc(db: Session, user_id: int, data: TienDoCreate):
        return LearningRepository.upsert_tien_do_bai_hoc(
            db=db,
            id_user=user_id,
            id_bai_hoc=data.id_bai_hoc,
            trang_thai_hoan_thanh=data.trang_thai_hoan_thanh,
        )

    # --- TIẾN ĐỘ CÂU HỎI ---
    @staticmethod
    def get_my_question_progress(db: Session, user_id: int, id_baihoc: Optional[int] = None):
        return LearningRepository.get_correct_question_progress(db, user_id, id_baihoc)

    @staticmethod
    def save_question_progress(db: Session, user_id: int, data: TienDoCauHoiCreate):
        cau_hoi = LearningRepository.get_cau_hoi_by_id(db, data.id_cauhoi)
        if not cau_hoi:
            raise HTTPException(status_code=404, detail="Không tìm thấy câu hỏi")

        cong_thuc = LearningRepository.get_cong_thuc_by_id(db, cau_hoi.id_congthuc)
        id_baihoc = cong_thuc.id_baihoc if cong_thuc else None

        record = LearningRepository.get_question_progress_record(db, user_id, data.id_cauhoi)
        if record:
            if data.da_lam_dung and not record.da_lam_dung:
                record.da_lam_dung = True
        else:
            record = TienDoCauHoiModel(
                id_user=user_id,
                id_cauhoi=data.id_cauhoi,
                da_lam_dung=data.da_lam_dung,
            )
            db.add(record)

        db.flush()
        
        lesson_completed = False
        if id_baihoc is not None:
            all_question_ids = LearningRepository.get_question_ids_by_bai_hoc(db, id_baihoc)
            if all_question_ids:
                done_count = LearningRepository.count_correct_questions_in_ids(db, user_id, all_question_ids)
                if done_count >= len(all_question_ids):
                    lesson_completed = True
                    lesson_progress = LearningRepository.get_tien_do_record(db, user_id, id_baihoc)
                    now_naive = datetime.now(timezone.utc).replace(tzinfo=None)
                    if lesson_progress:
                        lesson_progress.trang_thai_hoan_thanh = True
                        if not lesson_progress.ngay_hoan_thanh:
                            lesson_progress.ngay_hoan_thanh = now_naive
                    else:
                        db.add(
                            TienDoBaiHocModel(
                                id_user=user_id,
                                id_bai_hoc=id_baihoc,
                                trang_thai_hoan_thanh=True,
                                ngay_hoan_thanh=now_naive,
                            )
                        )
                        
                   
        db.commit()
        db.refresh(record)

        return TienDoCauHoiSaveResponse(
            id_user=record.id_user,
            id_cauhoi=record.id_cauhoi,
            da_lam_dung=record.da_lam_dung,
            updated_at=record.updated_at,
            id_bai_hoc=id_baihoc,
            lesson_completed=lesson_completed,
        )

    # --- ADMIN STATS ---
    @staticmethod
    def get_admin_stats(db: Session):
        topics = LearningRepository.get_all_chu_de(db)
        lessons = LearningRepository.get_all_bai_hoc(db)
        total_questions = LearningRepository.count_all_cau_hoi(db)
        lesson_progress = LearningRepository.get_all_completed_lesson_progress(db)
        question_progress = LearningRepository.get_all_correct_question_progress(db)

        return {
            "total_topics": len(topics),
            "total_lessons": len(lessons),
            "total_questions": total_questions,
            "topics": [
                {
                    "id": t.id,
                    "name": t.name,
                }
                for t in topics
            ],
            "lessons": [
                {
                    "id": b.id,
                    "id_chude": b.id_chude,
                    "tieu_de": b.tieu_de,
                    "loai_bai_hoc": b.loai_bai_hoc,
                }
                for b in lessons
            ],
            "lesson_progress": [
                {
                    "id_user": p.id_user,
                    "id_bai_hoc": p.id_bai_hoc,
                    "ngay_hoan_thanh": p.ngay_hoan_thanh.isoformat() if p.ngay_hoan_thanh else (
                        p.updated_at.isoformat() if p.updated_at else None
                    ),
                }
                for p in lesson_progress
            ],
            "question_progress": [
                {
                    "id_user": q.id_user,
                    "id_cauhoi": q.id_cauhoi,
                    "updated_at": q.updated_at.isoformat() if q.updated_at else None,
                }
                for q in question_progress
            ],
        }
    