from io import BytesIO
from typing import Dict, List, Tuple
from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session
import openpyxl
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

from models.exercise_models import (
    ChapterModel,
    LessonExerciseModel,
    QuestionModel,
)


def _clean_str(value) -> str:
    if value is None:
        return ""
    return str(value).strip()


def _clean_opt(value):
    s = _clean_str(value)
    return s if s else None


def _style_sheet(ws, header_hex: str = "3730A3"):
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


class ExerciseImportService:
    # ==========================================================
    # 1. TẠO FILE EXCEL MẪU (1 SHEET DUY NHẤT - KHÔNG MÃ)
    # ==========================================================
    @staticmethod
    def generate_exercise_template() -> BytesIO:
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Import_Bai_Tap"
        ws.append([
            "Ten_Chuong", "Tieu_De_Bai_Tap", "Loai_Bai_Tap", "Logo",
            "Loai_Cau_Hoi", "Cau_Tieng_Anh", "Cau_Tieng_Viet",
            "Highlight", "Lua_Chon_1", "Lua_Chon_2", "Lua_Chon_3", "Lua_Chon_4", "Dap_An_Dung",
            "Cac_Manh_Ghep"
        ])
        ws.append([
            "CHƯƠNG 1: TỪ VỰNG & NGỮ PHÁP CƠ BẢN",
            "Bài 4: Đồ ăn & Thức uống (Food & Drinks)",
            "tu_vung", "icons/food.png",
            "trac_nghiem",
            "She drinks a cup of coffee every morning.",
            "Cô ấy uống một tách cà phê mỗi sáng.",
            "coffee", "Trà sữa", "Cà phê", "Nước cam", "Sữa tươi", "Cà phê",
            ""
        ])
        ws.append([
            "", "", "", "",
            "trac_nghiem",
            "We ate fresh bread for breakfast.",
            "Chúng tôi đã ăn bánh mì tươi cho bữa sáng.",
            "bread", "Bánh mì", "Cơm trắng", "Phở bò", "Mì Ý", "Bánh mì",
            ""
        ])
        ws.append([
            "CHƯƠNG 1: TỪ VỰNG & NGỮ PHÁP CƠ BẢN",
            "Bài 5: Thì Tương Lai Gần (Be going to)",
            "ngu_phap", "icons/grammar.png",
            "sap_xep_cau",
            "We are going to visit Da Nang tomorrow.",
            "Chúng tôi dự định đi thăm Đà Nẵng vào ngày mai.",
            "", "", "", "", "", "",
            "visit Da Nang | We are going to | tomorrow."
        ])
        _style_sheet(ws, "3730A3")

        dv_loai_bt = DataValidation(type="list", formula1='"tu_vung,ngu_phap"', allow_blank=True)
        ws.add_data_validation(dv_loai_bt)
        dv_loai_bt.add("C2:C500")

        dv_loai_ch = DataValidation(type="list", formula1='"trac_nghiem,sap_xep_cau"', allow_blank=False)
        ws.add_data_validation(dv_loai_ch)
        dv_loai_ch.add("E2:E500")

        output = BytesIO()
        wb.save(output)
        output.seek(0)
        return output

    # ==========================================================
    # 2. IMPORT BÀI TẬP & CÂU HỎI (KẾ THỪA DÒNG TRÊN, BỎ QUA TRÙNG)
    # ==========================================================
    @staticmethod
    def import_exercise_excel(db: Session, file_bytes: bytes) -> dict:
        try:
            wb = openpyxl.load_workbook(BytesIO(file_bytes), data_only=True)
        except Exception:
            raise HTTPException(status_code=400, detail={"message": "File không phải định dạng Excel (.xlsx) hợp lệ.", "errors": []})

        ws = wb.worksheets[0]
        rows_iter = list(ws.iter_rows(values_only=True))
        if not rows_iter:
            raise HTTPException(status_code=400, detail={"message": f"Sheet '{ws.title}' đang trống.", "errors": []})

        headers = [_clean_str(h) for h in rows_iter[0]]
        required_cols = ["Ten_Chuong", "Tieu_De_Bai_Tap", "Loai_Cau_Hoi", "Cau_Tieng_Anh", "Cau_Tieng_Viet"]
        missing_cols = [c for c in required_cols if c not in headers]
        if missing_cols:
            raise HTTPException(
                status_code=400,
                detail={"message": "Cấu trúc file Excel không hợp lệ.", "errors": [f"Thiếu cột bắt buộc: {', '.join(missing_cols)}"]},
            )

        col_index = {h: idx for idx, h in enumerate(headers) if h}
        raw_rows = []
        for row_num, raw_row in enumerate(rows_iter[1:], start=2):
            if all(_clean_str(cell) == "" for cell in raw_row):
                continue
            row_dict = {"_row": row_num}
            for col_name, idx in col_index.items():
                row_dict[col_name] = raw_row[idx] if idx < len(raw_row) else None
            raw_rows.append(row_dict)

        if not raw_rows:
            raise HTTPException(status_code=400, detail={"message": "File Excel chưa có dữ liệu.", "errors": []})

        # Bước 1: Kế thừa dòng trên & Validate toàn bộ
        errors: List[str] = []
        normalized_rows: List[Dict] = []

        cur_chapter = ""
        cur_lesson = ""
        cur_lesson_type = "tu_vung"
        cur_logo = None

        for r in raw_rows:
            row_num = r["_row"]
            raw_chap = _clean_str(r.get("Ten_Chuong"))
            raw_les = _clean_str(r.get("Tieu_De_Bai_Tap"))
            raw_ltype = _clean_str(r.get("Loai_Bai_Tap"))

            if raw_chap:
                cur_chapter = raw_chap
            if raw_les:
                cur_lesson = raw_les
                cur_lesson_type = raw_ltype if raw_ltype else "tu_vung"
                cur_logo = _clean_opt(r.get("Logo"))
            elif raw_ltype:
                cur_lesson_type = raw_ltype

            q_type = _clean_str(r.get("Loai_Cau_Hoi"))
            en_sent = _clean_str(r.get("Cau_Tieng_Anh"))
            vi_sent = _clean_str(r.get("Cau_Tieng_Viet"))

            if not cur_chapter:
                errors.append(f"Dòng {row_num}: Thiếu Ten_Chuong (cần điền ở dòng đầu tiên).")
            if not cur_lesson:
                errors.append(f"Dòng {row_num}: Thiếu Tieu_De_Bai_Tap (cần điền ở dòng đầu tiên của bài tập).")
            if cur_lesson_type not in ("tu_vung", "ngu_phap"):
                errors.append(f"Dòng {row_num}: Loai_Bai_Tap chỉ nhận 'tu_vung' hoặc 'ngu_phap'.")
            if q_type not in ("trac_nghiem", "sap_xep_cau"):
                errors.append(f"Dòng {row_num}: Loai_Cau_Hoi chỉ nhận 'trac_nghiem' hoặc 'sap_xep_cau'.")
            if not en_sent:
                errors.append(f"Dòng {row_num}: Thiếu Cau_Tieng_Anh.")
            if not vi_sent:
                errors.append(f"Dòng {row_num}: Thiếu Cau_Tieng_Viet.")

            payload = {}
            if q_type == "trac_nghiem":
                highlight = _clean_str(r.get("Highlight"))
                options = [
                    _clean_str(r.get(f"Lua_Chon_{i}"))
                    for i in range(1, 5)
                    if _clean_str(r.get(f"Lua_Chon_{i}"))
                ]
                correct_ans = _clean_str(r.get("Dap_An_Dung"))

                if len(options) < 2:
                    errors.append(f"Dòng {row_num}: Câu trắc nghiệm cần ít nhất 2 lựa chọn (Lua_Chon_1..4).")
                if not correct_ans:
                    errors.append(f"Dòng {row_num}: Thiếu Dap_An_Dung cho câu trắc nghiệm.")
                elif correct_ans not in options:
                    errors.append(f"Dòng {row_num}: Dap_An_Dung '{correct_ans}' không khớp với bất kỳ lựa chọn nào.")

                payload = {
                    "highlight": highlight,
                    "options": options,
                    "correct_answer": correct_ans,
                }

            elif q_type == "sap_xep_cau":
                raw_frags = _clean_str(r.get("Cac_Manh_Ghep"))
                fragments = [p.strip() for p in raw_frags.split("|") if p.strip()]
                if len(fragments) < 2:
                    errors.append(f"Dòng {row_num}: Câu sắp xếp cần ít nhất 2 mảnh ghép ngăn cách bởi dấu '|'.")

                payload = {
                    "correct": en_sent,
                    "fragments": fragments,
                }

            normalized_rows.append({
                "chapter": cur_chapter,
                "lesson": cur_lesson,
                "lesson_type": cur_lesson_type,
                "logo": cur_logo,
                "q_type": q_type,
                "en_sent": en_sent,
                "vi_sent": vi_sent,
                "payload": payload,
            })

        if errors:
            raise HTTPException(status_code=400, detail={"message": "Dữ liệu trong file có lỗi, vui lòng kiểm tra lại.", "errors": errors})

        # Bước 2: Lưu DB trong 1 Transaction & Bỏ qua câu hỏi trùng
        stats = {
            "chapters_created": 0,
            "stations_created": 0,
            "stations_merged": 0,
            "questions_created": 0,
            "questions_skipped": 0,
        }
        try:
            seen_station_ids = set()
            seen_question_keys = set()  # (lesson_id, q_type, en_sent.lower())

            for item in normalized_rows:
                # 1. Tìm hoặc tạo Chương
                chapter_obj = (
                    db.query(ChapterModel)
                    .filter(func.lower(ChapterModel.name) == item["chapter"].lower())
                    .first()
                )
                if not chapter_obj:
                    max_chap_order = db.query(func.max(ChapterModel.order_index)).scalar() or 0
                    chapter_obj = ChapterModel(
                        name=item["chapter"],
                        order_index=max_chap_order + 1,
                    )
                    db.add(chapter_obj)
                    db.flush()
                    stats["chapters_created"] += 1

                # 2. Tìm hoặc tạo Trạm bài tập
                station_obj = (
                    db.query(LessonExerciseModel)
                    .filter(
                        LessonExerciseModel.chapter_id == chapter_obj.id,
                        func.lower(LessonExerciseModel.title) == item["lesson"].lower(),
                    )
                    .first()
                )
                if station_obj:
                    if station_obj.id not in seen_station_ids:
                        stats["stations_merged"] += 1
                        seen_station_ids.add(station_obj.id)
                else:
                    max_st_order = (
                        db.query(func.max(LessonExerciseModel.order_index))
                        .filter(LessonExerciseModel.chapter_id == chapter_obj.id)
                        .scalar()
                        or 0
                    )
                    station_obj = LessonExerciseModel(
                        chapter_id=chapter_obj.id,
                        title=item["lesson"],
                        logo=item["logo"],
                        lesson_type=item["lesson_type"],
                        order_index=max_st_order + 1,
                    )
                    db.add(station_obj)
                    db.flush()
                    stats["stations_created"] += 1
                    seen_station_ids.add(station_obj.id)

                # 3. Kiểm tra trùng câu hỏi trong cùng trạm
                q_key = (station_obj.id, item["q_type"], item["en_sent"].lower())
                if q_key in seen_question_keys:
                    stats["questions_skipped"] += 1
                    continue

                exists_q = (
                    db.query(QuestionModel.id)
                    .filter(
                        QuestionModel.lesson_id == station_obj.id,
                        QuestionModel.question_type == item["q_type"],
                        func.lower(QuestionModel.english_sentence) == item["en_sent"].lower(),
                    )
                    .first()
                )
                if exists_q:
                    seen_question_keys.add(q_key)
                    stats["questions_skipped"] += 1
                    continue

                new_q = QuestionModel(
                    lesson_id=station_obj.id,
                    question_type=item["q_type"],
                    english_sentence=item["en_sent"],
                    vietnamese_sentence=item["vi_sent"],
                    payload=item["payload"],
                )
                db.add(new_q)
                seen_question_keys.add(q_key)
                stats["questions_created"] += 1

            db.commit()
            return {
                "message": "Import Bài tập & Minigames thành công!",
                "summary": stats,
            }
        except Exception as exc:
            db.rollback()
            raise HTTPException(status_code=500, detail={"message": f"Lỗi khi lưu dữ liệu: {str(exc)}", "errors": []})