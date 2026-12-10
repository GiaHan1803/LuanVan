from typing import Optional
from sqlalchemy.orm import Session
from models.learning_models import (
    BaiHocModel,
    CauHoiModel,
    ChuDeModel,
    CongThucModel,
    LuaChonModel,
    TienDoBaiHocModel,
    TienDoCauHoiModel,
    TuVungModel,
)
from schemas.learning_schema import (
    BaiHocCreate,
    CauHoiCreate,
    ChuDeCreate,
    ChuDeUpdate,
    CongThucCreate,
    LuaChonCreate,
    TuVungCreate,
)
from datetime import datetime, timezone

class LearningRepository:
    # --- CHỦ ĐỀ ---
    @staticmethod
    def get_all_chu_de(db: Session):
        return db.query(ChuDeModel).all()

    @staticmethod
    def get_chu_de_by_id(db: Session, chu_de_id: int):
        return db.query(ChuDeModel).filter(ChuDeModel.id == chu_de_id).first()

    @staticmethod
    def create_chu_de(db: Session, data: ChuDeCreate):
        new_chu_de = ChuDeModel(name=data.name)
        db.add(new_chu_de)
        db.commit()
        db.refresh(new_chu_de)
        return new_chu_de

    @staticmethod
    def update_chu_de(db: Session, chu_de_id: int, data: ChuDeUpdate):
        chu_de = LearningRepository.get_chu_de_by_id(db, chu_de_id)
        if not chu_de:
            return None
        if data.name is not None:
            chu_de.name = data.name
        db.commit()
        db.refresh(chu_de)
        return chu_de

    @staticmethod
    def delete_chu_de(db: Session, chu_de_id: int):
        chu_de = LearningRepository.get_chu_de_by_id(db, chu_de_id)
        if not chu_de:
            return False
        db.delete(chu_de)
        db.commit()
        return True

    # --- BÀI HỌC ---
    @staticmethod
    def get_all_bai_hoc(db: Session):
        return db.query(BaiHocModel).all()

    @staticmethod
    def get_bai_hoc_by_chu_de(db: Session, id_chude: int):
        return db.query(BaiHocModel).filter(BaiHocModel.id_chude == id_chude).all()

    @staticmethod
    def get_bai_hoc_by_id(db: Session, bai_hoc_id: int):
        return db.query(BaiHocModel).filter(BaiHocModel.id == bai_hoc_id).first()

    @staticmethod
    def create_bai_hoc(db: Session, data: BaiHocCreate):
        new_bh = BaiHocModel(**data.model_dump())
        db.add(new_bh)
        db.commit()
        db.refresh(new_bh)
        return new_bh

    @staticmethod
    def update_bai_hoc(db: Session, bai_hoc_id: int, data: BaiHocCreate):
        bh = LearningRepository.get_bai_hoc_by_id(db, bai_hoc_id)
        if not bh:
            return None
        for key, value in data.model_dump().items():
            setattr(bh, key, value)
        db.commit()
        db.refresh(bh)
        return bh

    @staticmethod
    def delete_bai_hoc(db: Session, bai_hoc_id: int):
        bh = LearningRepository.get_bai_hoc_by_id(db, bai_hoc_id)
        if not bh:
            return False
        db.delete(bh)
        db.commit()
        return True

    # --- TỪ VỰNG ---
    @staticmethod
    def get_all_tu_vung(db: Session):
        return db.query(TuVungModel).all()

    @staticmethod
    def search_tu_vung(db: Session, keyword: str):
        return db.query(TuVungModel).filter(
            TuVungModel.tiengAnh.like(f"%{keyword}%") | TuVungModel.tiengViet.like(f"%{keyword}%")
        ).all()

    @staticmethod
    def get_tu_vung_by_bai_hoc(db: Session, id_baihoc: int):
        return db.query(TuVungModel).filter(TuVungModel.id_baihoc == id_baihoc).all()

    @staticmethod
    def get_tu_vung_by_id(db: Session, tu_vung_id: int):
        return db.query(TuVungModel).filter(TuVungModel.id == tu_vung_id).first()

    @staticmethod
    def create_tu_vung(db: Session, data: TuVungCreate):
        new_tv = TuVungModel(**data.model_dump())
        db.add(new_tv)
        db.commit()
        db.refresh(new_tv)
        return new_tv

    @staticmethod
    def update_tu_vung(db: Session, tu_vung_id: int, data: TuVungCreate):
        tv = LearningRepository.get_tu_vung_by_id(db, tu_vung_id)
        if not tv:
            return None
        for key, value in data.model_dump().items():
            setattr(tv, key, value)
        db.commit()
        db.refresh(tv)
        return tv

    @staticmethod
    def delete_tu_vung(db: Session, tu_vung_id: int):
        tv = LearningRepository.get_tu_vung_by_id(db, tu_vung_id)
        if not tv:
            return False
        db.delete(tv)
        db.commit()
        return True

    # --- CÔNG THỨC ---
    @staticmethod
    def get_all_cong_thuc(db: Session):
        return db.query(CongThucModel).all()

    @staticmethod
    def get_cong_thuc_by_bai_hoc(db: Session, id_baihoc: int):
        return db.query(CongThucModel).filter(CongThucModel.id_baihoc == id_baihoc).all()

    @staticmethod
    def get_cong_thuc_by_id(db: Session, cong_thuc_id: int):
        return db.query(CongThucModel).filter(CongThucModel.id == cong_thuc_id).first()

    @staticmethod
    def create_cong_thuc(db: Session, data: CongThucCreate):
        new_ct = CongThucModel(**data.model_dump())
        db.add(new_ct)
        db.commit()
        db.refresh(new_ct)
        return new_ct

    @staticmethod
    def update_cong_thuc(db: Session, cong_thuc_id: int, data: CongThucCreate):
        ct = LearningRepository.get_cong_thuc_by_id(db, cong_thuc_id)
        if not ct:
            return None
        for key, value in data.model_dump().items():
            setattr(ct, key, value)
        db.commit()
        db.refresh(ct)
        return ct

    @staticmethod
    def delete_cong_thuc(db: Session, cong_thuc_id: int):
        ct = LearningRepository.get_cong_thuc_by_id(db, cong_thuc_id)
        if not ct:
            return False
        db.delete(ct)
        db.commit()
        return True

    # --- CÂU HỎI ---
    @staticmethod
    def get_cau_hoi_by_cong_thuc(db: Session, id_congthuc: int):
        return db.query(CauHoiModel).filter(CauHoiModel.id_congthuc == id_congthuc).all()

    @staticmethod
    def get_cau_hoi_by_id(db: Session, cau_hoi_id: int):
        return db.query(CauHoiModel).filter(CauHoiModel.id == cau_hoi_id).first()

    @staticmethod
    def create_cau_hoi(db: Session, data: CauHoiCreate):
        new_ch = CauHoiModel(**data.model_dump())
        db.add(new_ch)
        db.commit()
        db.refresh(new_ch)
        return new_ch

    @staticmethod
    def update_cau_hoi(db: Session, cau_hoi_id: int, data: CauHoiCreate):
        ch = LearningRepository.get_cau_hoi_by_id(db, cau_hoi_id)
        if not ch:
            return None
        for key, value in data.model_dump().items():
            setattr(ch, key, value)
        db.commit()
        db.refresh(ch)
        return ch

    @staticmethod
    def delete_cau_hoi(db: Session, cau_hoi_id: int):
        ch = LearningRepository.get_cau_hoi_by_id(db, cau_hoi_id)
        if not ch:
            return False
        db.delete(ch)
        db.commit()
        return True

    # --- LỰA CHỌN ---
    @staticmethod
    def get_lua_chon_by_cau_hoi(db: Session, id_cauhoi: int):
        return db.query(LuaChonModel).filter(LuaChonModel.id_cauhoi == id_cauhoi).all()

    @staticmethod
    def get_lua_chon_by_id(db: Session, lua_chon_id: int):
        return db.query(LuaChonModel).filter(LuaChonModel.id == lua_chon_id).first()

    @staticmethod
    def create_lua_chon(db: Session, data: LuaChonCreate):
        new_lc = LuaChonModel(**data.model_dump())
        db.add(new_lc)
        db.commit()
        db.refresh(new_lc)
        return new_lc

    @staticmethod
    def update_lua_chon(db: Session, lua_chon_id: int, data: LuaChonCreate):
        lc = LearningRepository.get_lua_chon_by_id(db, lua_chon_id)
        if not lc:
            return None
        for key, value in data.model_dump().items():
            setattr(lc, key, value)
        db.commit()
        db.refresh(lc)
        return lc

    @staticmethod
    def delete_lua_chon(db: Session, lua_chon_id: int):
        lc = LearningRepository.get_lua_chon_by_id(db, lua_chon_id)
        if not lc:
            return False
        db.delete(lc)
        db.commit()
        return True

    # --- TIẾN ĐỘ BÀI HỌC ---
    @staticmethod
    def get_tien_do_by_user(db: Session, id_user: int):
        return db.query(TienDoBaiHocModel).filter(TienDoBaiHocModel.id_user == id_user).all()

    @staticmethod
    def get_tien_do_record(db: Session, id_user: int, id_bai_hoc: int):
        return db.query(TienDoBaiHocModel).filter(
            TienDoBaiHocModel.id_user == id_user,
            TienDoBaiHocModel.id_bai_hoc == id_bai_hoc,
        ).first()

    @staticmethod
    def upsert_tien_do_bai_hoc(db: Session, id_user: int, id_bai_hoc: int, trang_thai_hoan_thanh: bool):
        progress = LearningRepository.get_tien_do_record(db, id_user, id_bai_hoc)
        if progress:
            progress.trang_thai_hoan_thanh = trang_thai_hoan_thanh
        else:
            progress = TienDoBaiHocModel(
                id_user=id_user,
                id_bai_hoc=id_bai_hoc,
                trang_thai_hoan_thanh=trang_thai_hoan_thanh,
            )
            db.add(progress)
        db.commit()
        db.refresh(progress)
        return progress

    # --- TIẾN ĐỘ CÂU HỎI ---
    @staticmethod
    def get_correct_question_progress(db: Session, id_user: int, id_baihoc: Optional[int] = None):
        query = db.query(TienDoCauHoiModel).filter(
            TienDoCauHoiModel.id_user == id_user,
            TienDoCauHoiModel.da_lam_dung == True,
        )
        if id_baihoc is not None:
            query = (
                query.join(CauHoiModel, TienDoCauHoiModel.id_cauhoi == CauHoiModel.id)
                .join(CongThucModel, CauHoiModel.id_congthuc == CongThucModel.id)
                .filter(CongThucModel.id_baihoc == id_baihoc)
            )
        return query.all()

    @staticmethod
    def get_question_progress_record(db: Session, id_user: int, id_cauhoi: int):
        return db.query(TienDoCauHoiModel).filter(
            TienDoCauHoiModel.id_user == id_user,
            TienDoCauHoiModel.id_cauhoi == id_cauhoi,
        ).first()

    @staticmethod
    def get_question_ids_by_bai_hoc(db: Session, id_baihoc: int):
        rows = (
            db.query(CauHoiModel.id)
            .join(CongThucModel, CauHoiModel.id_congthuc == CongThucModel.id)
            .filter(CongThucModel.id_baihoc == id_baihoc)
            .all()
        )
        return [row[0] for row in rows]

    @staticmethod
    def count_correct_questions_in_ids(db: Session, id_user: int, question_ids: list):
        if not question_ids:
            return 0
        return db.query(TienDoCauHoiModel).filter(
            TienDoCauHoiModel.id_user == id_user,
            TienDoCauHoiModel.da_lam_dung == True,
            TienDoCauHoiModel.id_cauhoi.in_(question_ids),
        ).count()

    @staticmethod
    def upsert_tien_do_bai_hoc(db: Session, id_user: int, id_bai_hoc: int, trang_thai_hoan_thanh: bool):
        progress = LearningRepository.get_tien_do_record(db, id_user, id_bai_hoc)
        now_naive = datetime.now(timezone.utc).replace(tzinfo=None)
        if progress:
            progress.trang_thai_hoan_thanh = trang_thai_hoan_thanh
            if trang_thai_hoan_thanh and not progress.ngay_hoan_thanh:
                progress.ngay_hoan_thanh = now_naive
        else:
            progress = TienDoBaiHocModel(
                id_user=id_user,
                id_bai_hoc=id_bai_hoc,
                trang_thai_hoan_thanh=trang_thai_hoan_thanh,
                ngay_hoan_thanh=now_naive if trang_thai_hoan_thanh else None,
            )
            db.add(progress)
        db.commit()
        db.refresh(progress)
        return progress

    # --- ADMIN STATS ---
    @staticmethod
    def count_all_cau_hoi(db: Session) -> int:
        return db.query(CauHoiModel).count()

    @staticmethod
    def get_all_completed_lesson_progress(db: Session):
        return (
            db.query(TienDoBaiHocModel)
            .filter(TienDoBaiHocModel.trang_thai_hoan_thanh == True)
            .all()
        )

    @staticmethod
    def get_all_correct_question_progress(db: Session):
        return (
            db.query(TienDoCauHoiModel)
            .filter(TienDoCauHoiModel.da_lam_dung == True)
            .all()
        )