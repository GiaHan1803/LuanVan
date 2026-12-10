from io import BytesIO
from typing import Dict, List, Tuple
from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session
import openpyxl
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

from models.learning_models import (
    BaiHocModel,
    CauHoiModel,
    ChuDeModel,
    CongThucModel,
    LuaChonModel,
    TuVungModel,
)


def _clean_str(value) -> str:
    if value is None:
        return ""
    return str(value).strip()


def _clean_opt(value):
    s = _clean_str(value)
    return s if s else None


def _style_sheet(ws, header_hex: str = "3B4D61"):
    header_font = Font(name="Calibri", size=11, bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color=header_hex, end_color=header_hex, fill_type="solid")
    thin = Side(border_style="thin", color="CBD5E1")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    ws.freeze_panes = "A2"
    ws.row_dimensions[1].height = 26

    for col in range(1, ws.max_column + 1):
        cell = ws.cell(row=1, column=col)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = border

        max_len = max(len(str(ws.cell(row=r, column=col).value or "")) for r in range(1, ws.max_row + 1))
        ws.column_dimensions[get_column_letter(col)].width = min(max(max_len + 4, 15), 38)


def _read_first_sheet(wb: openpyxl.Workbook, required_cols: List[str]) -> Tuple[List[Dict], List[str]]:
    ws = wb.worksheets[0]
    rows_iter = list(ws.iter_rows(values_only=True))
    if not rows_iter:
        return [], [f"Sheet '{ws.title}' đang trống."]

    headers = [_clean_str(h) for h in rows_iter[0]]
    missing_cols = [c for c in required_cols if c not in headers]
    if missing_cols:
        return [], [f"Sheet '{ws.title}' thiếu cột bắt buộc: {', '.join(missing_cols)}"]

    col_index = {h: idx for idx, h in enumerate(headers) if h}
    parsed_rows = []
    for row_num, raw_row in enumerate(rows_iter[1:], start=2):
        if all(_clean_str(cell) == "" for cell in raw_row):
            continue
        row_dict = {"_row": row_num}
        for col_name, idx in col_index.items():
            row_dict[col_name] = raw_row[idx] if idx < len(raw_row) else None
        parsed_rows.append(row_dict)

    return parsed_rows, []


class LearningImportService:
    # ==========================================================
    # 1. TẠO FILE EXCEL MẪU (1 SHEET DUY NHẤT - KHÔNG MÃ)
    # ==========================================================
    @staticmethod
    def generate_vocab_template() -> BytesIO:
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Import_Tu_Vung"
        ws.append([
            "Ten_Chu_De", "Tieu_De_Bai_Hoc", "Mo_Ta", "Logo",
            "Tieng_Anh", "Tieng_Viet", "Phien_Am",
            "Hinh_Anh_Path", "Am_Thanh_Path", "Vi_Du_Tieng_Anh", "Dich_Nghia_Tieng_Viet"
        ])
        ws.append([
            "Tiếng Anh Giao Tiếp Cơ Bản", "Từ vựng Du lịch & Sân bay",
            "Từ vựng dùng khi làm thủ tục bay và di chuyển.", "icons/travel.png",
            "Boarding pass", "Thẻ lên máy bay", "/ˈbɔː.dɪŋ ˌpɑːs/",
            "images/boarding_pass.jpg", "audio/boarding_pass.mp3",
            "Please show your boarding pass at the gate.",
            "Vui lòng xuất trình thẻ lên máy bay tại cổng."
        ])
        ws.append([
            "", "", "", "",
            "Luggage", "Hành lý", "/ˈlʌɡ.ɪdʒ/",
            "images/luggage.jpg", "audio/luggage.mp3",
            "Don't leave your luggage unattended.",
            "Đừng để hành lý của bạn không có người trông coi."
        ])
        _style_sheet(ws, "3B4D61")

        output = BytesIO()
        wb.save(output)
        output.seek(0)
        return output

    @staticmethod
    def generate_grammar_template() -> BytesIO:
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Import_Ngu_Phap"
        ws.append([
            "Ten_Chu_De", "Tieu_De_Bai_Hoc", "Mo_Ta",
            "Ten_Cong_Thuc", "Loai_Cong_Thuc", "Noi_Dung_Cong_Thuc", "Phan_Tich",
            "Noi_Dung_Cau_Hoi",
            "Dap_An_A", "Giai_Thich_A",
            "Dap_An_B", "Giai_Thich_B",
            "Dap_An_C", "Giai_Thich_C",
            "Dap_An_D", "Giai_Thich_D",
            "Dap_An_Dung"
        ])
        ws.append([
            "Ngữ Pháp Nền Tảng (Grammar Essentials)", "Thì Tương Lai Đơn (Future Simple)",
            "Diễn tả quyết định tức thời và dự đoán tương lai.",
            "Khẳng định Tương Lai Đơn", "Ngữ pháp", "S + will + V_inf + O",
            "Dùng will cho mọi chủ ngữ, động từ theo sau nguyên mẫu.",
            'Điền động từ đúng: "I think it _______ (rain) tomorrow."',
            "rains", "Không dùng Hiện tại đơn cho dự đoán tương lai.",
            "will rain", "Đúng cấu trúc Tương lai đơn: will + V_inf.",
            "rained", "Sai thì, 'rained' là Quá khứ đơn.",
            "will raining", "Sau 'will' phải là động từ nguyên mẫu.",
            "B"
        ])
        ws.append([
            "", "", "",
            "", "", "", "",
            "Chọn câu đúng ngữ pháp ở thì Tương Lai Đơn:",
            "She will goes to Hanoi next week.", "Sau 'will' không chia thêm 'es'.",
            "She wills go to Hanoi next week.", "Không thêm 's' vào trợ động từ 'will'.",
            "She will go to Hanoi next week.", "Đúng cấu trúc: S + will + V_inf ('go').",
            "She going to Hanoi next week.", "Thiếu động từ to be 'is'.",
            "C"
        ])
        _style_sheet(ws, "2E4F4F")

        dv = DataValidation(type="list", formula1='"A,B,C,D"', allow_blank=False)
        ws.add_data_validation(dv)
        dv.add("Q2:Q500")

        output = BytesIO()
        wb.save(output)
        output.seek(0)
        return output

    # ==========================================================
    # 2. HELPER TÌM HOẶC TẠO CHỦ ĐỀ / BÀI HỌC
    # ==========================================================
    @staticmethod
    def _get_or_create_topic(db: Session, topic_name: str, stats: dict) -> ChuDeModel:
        existing = (
            db.query(ChuDeModel)
            .filter(func.lower(ChuDeModel.name) == topic_name.lower())
            .first()
        )
        if existing:
            return existing
        new_topic = ChuDeModel(name=topic_name)
        db.add(new_topic)
        db.flush()
        stats["topics_created"] += 1
        return new_topic

    @staticmethod
    def _get_or_create_lesson(
        db: Session,
        topic_id: int,
        tieu_de: str,
        loai_bai_hoc: str,
        mo_ta,
        logo,
        stats: dict,
        seen_lesson_ids: set,
    ) -> BaiHocModel:
        existing = (
            db.query(BaiHocModel)
            .filter(
                BaiHocModel.id_chude == topic_id,
                func.lower(BaiHocModel.tieu_de) == tieu_de.lower(),
            )
            .first()
        )
        if existing:
            if existing.loai_bai_hoc != loai_bai_hoc:
                raise ValueError(
                    f"Bài học '{tieu_de}' đã tồn tại với loại '{existing.loai_bai_hoc}', không thể gộp loại '{loai_bai_hoc}'."
                )
            if existing.id not in seen_lesson_ids:
                stats["lessons_merged"] += 1
                seen_lesson_ids.add(existing.id)
            return existing

        new_lesson = BaiHocModel(
            id_chude=topic_id,
            tieu_de=tieu_de,
            loai_bai_hoc=loai_bai_hoc,
            mo_ta=mo_ta,
            logo=logo,
        )
        db.add(new_lesson)
        db.flush()
        stats["lessons_created"] += 1
        seen_lesson_ids.add(new_lesson.id)
        return new_lesson

    # ==========================================================
    # 3. IMPORT TỪ VỰNG (1 SHEET, KẾ THỪA DÒNG TRÊN, BỎ QUA TRÙNG)
    # ==========================================================
    @staticmethod
    def import_vocab_excel(db: Session, file_bytes: bytes) -> dict:
        try:
            wb = openpyxl.load_workbook(BytesIO(file_bytes), data_only=True)
        except Exception:
            raise HTTPException(status_code=400, detail={"message": "File không phải định dạng Excel (.xlsx) hợp lệ.", "errors": []})

        rows, err = _read_first_sheet(wb, ["Ten_Chu_De", "Tieu_De_Bai_Hoc", "Tieng_Anh", "Tieng_Viet"])
        if err:
            raise HTTPException(status_code=400, detail={"message": "Cấu trúc file Excel không hợp lệ.", "errors": err})
        if not rows:
            raise HTTPException(status_code=400, detail={"message": "File Excel chưa có dữ liệu.", "errors": []})

        # Bước 1: Kế thừa dòng trên & Validate toàn bộ
        errors: List[str] = []
        normalized_rows: List[Dict] = []

        cur_topic = ""
        cur_lesson = ""
        cur_mo_ta = None
        cur_logo = None

        for r in rows:
            row_num = r["_row"]
            raw_topic = _clean_str(r.get("Ten_Chu_De"))
            raw_lesson = _clean_str(r.get("Tieu_De_Bai_Hoc"))

            if raw_topic:
                cur_topic = raw_topic
            if raw_lesson:
                cur_lesson = raw_lesson
                cur_mo_ta = _clean_opt(r.get("Mo_Ta"))
                cur_logo = _clean_opt(r.get("Logo"))

            en = _clean_str(r.get("Tieng_Anh"))
            vi = _clean_str(r.get("Tieng_Viet"))

            if not cur_topic:
                errors.append(f"Dòng {row_num}: Thiếu Ten_Chu_De (cần điền ở dòng đầu tiên của nhóm).")
            if not cur_lesson:
                errors.append(f"Dòng {row_num}: Thiếu Tieu_De_Bai_Hoc (cần điền ở dòng đầu tiên của bài).")
            if not en:
                errors.append(f"Dòng {row_num}: Thiếu cột Tieng_Anh.")
            if not vi:
                errors.append(f"Dòng {row_num}: Thiếu cột Tieng_Viet.")

            normalized_rows.append({
                "topic": cur_topic,
                "lesson": cur_lesson,
                "mo_ta": cur_mo_ta,
                "logo": cur_logo,
                "en": en,
                "vi": vi,
                "phien_am": _clean_opt(r.get("Phien_Am")),
                "hinh_anh": _clean_opt(r.get("Hinh_Anh_Path")),
                "am_thanh": _clean_opt(r.get("Am_Thanh_Path")),
                "vi_du": _clean_opt(r.get("Vi_Du_Tieng_Anh")),
                "dich_nghia": _clean_opt(r.get("Dich_Nghia_Tieng_Viet")),
            })

        if errors:
            raise HTTPException(status_code=400, detail={"message": "Dữ liệu trong file có lỗi, vui lòng kiểm tra lại.", "errors": errors})

        # Bước 2: Lưu DB trong 1 Transaction & Bỏ qua từ vựng trùng
        stats = {
            "topics_created": 0,
            "lessons_created": 0,
            "lessons_merged": 0,
            "vocabs_created": 0,
            "vocabs_skipped": 0,
        }
        try:
            seen_lesson_ids = set()
            seen_vocab_keys = set()  # (lesson_id, en.lower())

            for item in normalized_rows:
                topic_obj = LearningImportService._get_or_create_topic(db, item["topic"], stats)
                lesson_obj = LearningImportService._get_or_create_lesson(
                    db=db,
                    topic_id=topic_obj.id,
                    tieu_de=item["lesson"],
                    loai_bai_hoc="tu_vung",
                    mo_ta=item["mo_ta"],
                    logo=item["logo"],
                    stats=stats,
                    seen_lesson_ids=seen_lesson_ids,
                )

                vocab_key = (lesson_obj.id, item["en"].lower())
                if vocab_key in seen_vocab_keys:
                    stats["vocabs_skipped"] += 1
                    continue

                exists_in_db = (
                    db.query(TuVungModel.id)
                    .filter(
                        TuVungModel.id_baihoc == lesson_obj.id,
                        func.lower(TuVungModel.tiengAnh) == item["en"].lower(),
                    )
                    .first()
                )
                if exists_in_db:
                    seen_vocab_keys.add(vocab_key)
                    stats["vocabs_skipped"] += 1
                    continue

                new_tv = TuVungModel(
                    id_baihoc=lesson_obj.id,
                    tiengAnh=item["en"],
                    tiengViet=item["vi"],
                    phienAm=item["phien_am"],
                    hinhAnh_path=item["hinh_anh"],
                    amThanh_path=item["am_thanh"],
                    viDu_tiengAnh=item["vi_du"],
                    dichNghia_tiengViet=item["dich_nghia"],
                )
                db.add(new_tv)
                seen_vocab_keys.add(vocab_key)
                stats["vocabs_created"] += 1

            db.commit()
            return {
                "message": "Import bài học Từ vựng thành công!",
                "summary": stats,
            }
        except ValueError as ve:
            db.rollback()
            raise HTTPException(status_code=400, detail={"message": str(ve), "errors": [str(ve)]})
        except Exception as exc:
            db.rollback()
            raise HTTPException(status_code=500, detail={"message": f"Lỗi khi lưu dữ liệu: {str(exc)}", "errors": []})

    # ==========================================================
    # 4. IMPORT NGỮ PHÁP (1 SHEET, KẾ THỪA DÒNG TRÊN, BỎ QUA TRÙNG)
    # ==========================================================
    @staticmethod
    def import_grammar_excel(db: Session, file_bytes: bytes) -> dict:
        try:
            wb = openpyxl.load_workbook(BytesIO(file_bytes), data_only=True)
        except Exception:
            raise HTTPException(status_code=400, detail={"message": "File không phải định dạng Excel (.xlsx) hợp lệ.", "errors": []})

        required = [
            "Ten_Chu_De", "Tieu_De_Bai_Hoc",
            "Ten_Cong_Thuc", "Noi_Dung_Cong_Thuc",
            "Noi_Dung_Cau_Hoi", "Dap_An_A", "Dap_An_B", "Dap_An_Dung"
        ]
        rows, err = _read_first_sheet(wb, required)
        if err:
            raise HTTPException(status_code=400, detail={"message": "Cấu trúc file Excel không hợp lệ.", "errors": err})
        if not rows:
            raise HTTPException(status_code=400, detail={"message": "File Excel chưa có dữ liệu.", "errors": []})

        errors: List[str] = []
        normalized_rows: List[Dict] = []
        valid_letters = ("A", "B", "C", "D")

        cur_topic = ""
        cur_lesson = ""
        cur_mo_ta = None
        cur_logo = None

        cur_formula = ""
        cur_loai_ct = "Ngữ pháp"
        cur_noi_dung_ct = ""
        cur_phan_tich = None

        for r in rows:
            row_num = r["_row"]
            raw_topic = _clean_str(r.get("Ten_Chu_De"))
            raw_lesson = _clean_str(r.get("Tieu_De_Bai_Hoc"))
            raw_formula = _clean_str(r.get("Ten_Cong_Thuc"))

            if raw_topic:
                cur_topic = raw_topic
            if raw_lesson:
                cur_lesson = raw_lesson
                cur_mo_ta = _clean_opt(r.get("Mo_Ta"))
                cur_logo = _clean_opt(r.get("Logo"))
                # Đổi sang bài học mới thì reset công thức hiện tại
                cur_formula = ""
                cur_noi_dung_ct = ""
                cur_phan_tich = None

            if raw_formula:
                cur_formula = raw_formula
                cur_loai_ct = _clean_str(r.get("Loai_Cong_Thuc")) or "Ngữ pháp"
                cur_noi_dung_ct = _clean_str(r.get("Noi_Dung_Cong_Thuc"))
                cur_phan_tich = _clean_opt(r.get("Phan_Tich"))

            q_text = _clean_str(r.get("Noi_Dung_Cau_Hoi"))
            correct_letter = _clean_str(r.get("Dap_An_Dung")).upper()

            if not cur_topic:
                errors.append(f"Dòng {row_num}: Thiếu Ten_Chu_De (cần điền ở dòng đầu tiên).")
            if not cur_lesson:
                errors.append(f"Dòng {row_num}: Thiếu Tieu_De_Bai_Hoc (cần điền ở dòng đầu tiên của bài).")
            if not cur_formula:
                errors.append(f"Dòng {row_num}: Thiếu Ten_Cong_Thuc.")
            if not cur_noi_dung_ct:
                errors.append(f"Dòng {row_num}: Thiếu Noi_Dung_Cong_Thuc cho công thức '{cur_formula}'.")
            if not q_text:
                errors.append(f"Dòng {row_num}: Thiếu Noi_Dung_Cau_Hoi.")

            options_list = []
            filled_letters = set()
            for lt in valid_letters:
                ans = _clean_str(r.get(f"Dap_An_{lt}"))
                if ans:
                    filled_letters.add(lt)
                    options_list.append({
                        "letter": lt,
                        "text": ans,
                        "explain": _clean_opt(r.get(f"Giai_Thich_{lt}")),
                    })

            if len(options_list) < 2:
                errors.append(f"Dòng {row_num}: Cần ít nhất 2 đáp án không trống.")
            if correct_letter not in valid_letters:
                errors.append(f"Dòng {row_num}: Dap_An_Dung phải là A, B, C hoặc D.")
            elif correct_letter not in filled_letters:
                errors.append(f"Dòng {row_num}: Dap_An_Dung là '{correct_letter}' nhưng cột Dap_An_{correct_letter} đang trống.")

            normalized_rows.append({
                "topic": cur_topic,
                "lesson": cur_lesson,
                "mo_ta": cur_mo_ta,
                "logo": cur_logo,
                "formula": cur_formula,
                "loai_ct": cur_loai_ct,
                "noi_dung_ct": cur_noi_dung_ct,
                "phan_tich": cur_phan_tich,
                "q_text": q_text,
                "options": options_list,
                "correct_letter": correct_letter,
            })

        if errors:
            raise HTTPException(status_code=400, detail={"message": "Dữ liệu trong file có lỗi, vui lòng kiểm tra lại.", "errors": errors})

        stats = {
            "topics_created": 0,
            "lessons_created": 0,
            "lessons_merged": 0,
            "formulas_created": 0,
            "formulas_merged": 0,
            "questions_created": 0,
            "questions_skipped": 0,
        }
        try:
            seen_lesson_ids = set()
            seen_formula_ids = set()
            seen_question_keys = set()  # (formula_id, q_text.lower())

            for item in normalized_rows:
                topic_obj = LearningImportService._get_or_create_topic(db, item["topic"], stats)
                lesson_obj = LearningImportService._get_or_create_lesson(
                    db=db,
                    topic_id=topic_obj.id,
                    tieu_de=item["lesson"],
                    loai_bai_hoc="ngu_phap",
                    mo_ta=item["mo_ta"],
                    logo=item["logo"],
                    stats=stats,
                    seen_lesson_ids=seen_lesson_ids,
                )

                formula_obj = (
                    db.query(CongThucModel)
                    .filter(
                        CongThucModel.id_baihoc == lesson_obj.id,
                        func.lower(CongThucModel.tieu_de) == item["formula"].lower(),
                    )
                    .first()
                )
                if formula_obj:
                    if formula_obj.id not in seen_formula_ids:
                        stats["formulas_merged"] += 1
                        seen_formula_ids.add(formula_obj.id)
                else:
                    formula_obj = CongThucModel(
                        id_baihoc=lesson_obj.id,
                        tieu_de=item["formula"],
                        loai_cong_thuc=item["loai_ct"],
                        noi_dung=item["noi_dung_ct"],
                        phan_tich=item["phan_tich"],
                    )
                    db.add(formula_obj)
                    db.flush()
                    stats["formulas_created"] += 1
                    seen_formula_ids.add(formula_obj.id)

                q_key = (formula_obj.id, item["q_text"].lower())
                if q_key in seen_question_keys:
                    stats["questions_skipped"] += 1
                    continue

                exists_q = (
                    db.query(CauHoiModel.id)
                    .filter(
                        CauHoiModel.id_congthuc == formula_obj.id,
                        func.lower(CauHoiModel.cau) == item["q_text"].lower(),
                    )
                    .first()
                )
                if exists_q:
                    seen_question_keys.add(q_key)
                    stats["questions_skipped"] += 1
                    continue

                new_q = CauHoiModel(
                    id_congthuc=formula_obj.id,
                    cau=item["q_text"],
                )
                db.add(new_q)
                db.flush()

                for opt in item["options"]:
                    db.add(
                        LuaChonModel(
                            id_cauhoi=new_q.id,
                            dap_an=opt["text"],
                            co_dung_khong=(opt["letter"] == item["correct_letter"]),
                            giai_thich=opt["explain"],
                        )
                    )

                seen_question_keys.add(q_key)
                stats["questions_created"] += 1

            db.commit()
            return {
                "message": "Import bài học Ngữ pháp thành công!",
                "summary": stats,
            }
        except ValueError as ve:
            db.rollback()
            raise HTTPException(status_code=400, detail={"message": str(ve), "errors": [str(ve)]})
        except Exception as exc:
            db.rollback()
            raise HTTPException(status_code=500, detail={"message": f"Lỗi khi lưu dữ liệu: {str(exc)}", "errors": []})