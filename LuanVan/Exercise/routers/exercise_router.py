# Exercise/routers/exercise_router.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from database_exercise import get_exercise_db
from dependencies import get_current_admin, get_current_user_id
from schemas.exercise_schema import (
    ChapterCreate,
    ChapterResponse,
    LessonCreate,
    LessonResponse,
    QuestionCreate,
    QuestionResponse,
    ExerciseProgressCreate,
    ExerciseProgressResponse,
)
from services.exercise_service import ExerciseService
from fastapi import APIRouter, Depends, File, UploadFile
from fastapi.responses import StreamingResponse
from services.exercise_import_service import ExerciseImportService

router = APIRouter(prefix="/api/exercise", tags=["Exercise Module - Minigames & JSON Payload"])


# ==================== CHAPTER MANAGEMENT ====================
@router.get("/chapters", response_model=List[ChapterResponse], summary="Get all chapters")
def get_all_chapters(db: Session = Depends(get_exercise_db)):
    return ExerciseService(db).get_all_chapters()


@router.post("/chapters", response_model=ChapterResponse, summary="Create a new chapter")
def create_chapter(
    data: ChapterCreate,
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).create_chapter(data)


@router.put("/chapters/{id}", response_model=ChapterResponse, summary="Update a chapter")
def update_chapter(
    id: int,
    data: ChapterCreate,
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).update_chapter(id, data)


@router.delete("/chapters/{id}", summary="Delete a chapter")
def delete_chapter(
    id: int,
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).delete_chapter(id)


# ==================== LESSON MANAGEMENT ====================
@router.get("/lessons", response_model=List[LessonResponse], summary="Get all lessons")
def get_all_lessons(db: Session = Depends(get_exercise_db)):
    return ExerciseService(db).get_all_lessons()


@router.get("/lessons/chapter/{chapter_id}", response_model=List[LessonResponse], summary="Get lessons by chapter ID")
def get_lessons_by_chapter(chapter_id: int, db: Session = Depends(get_exercise_db)):
    return ExerciseService(db).get_lessons_by_chapter(chapter_id)


@router.post("/lessons", response_model=LessonResponse, summary="Create a new lesson")
def create_lesson(
    data: LessonCreate,
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).create_lesson(data)


@router.put("/lessons/{id}", response_model=LessonResponse, summary="Update a lesson")
def update_lesson(
    id: int,
    data: LessonCreate,
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).update_lesson(id, data)


@router.delete("/lessons/{id}", summary="Delete a lesson")
def delete_lesson(
    id: int,
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).delete_lesson(id)


# ==================== QUESTION & PAYLOAD MANAGEMENT ====================
@router.get("/questions", response_model=List[QuestionResponse], summary="Get all questions")
def get_all_questions(db: Session = Depends(get_exercise_db)):
    return ExerciseService(db).get_all_questions()


@router.get(
    "/questions/lesson/{lesson_id}",
    response_model=List[QuestionResponse],
    summary="Get questions by lesson ID (For Minigames)",
)
def get_questions_by_lesson(lesson_id: int, db: Session = Depends(get_exercise_db)):
    return ExerciseService(db).get_questions_by_lesson(lesson_id)


@router.post("/questions", response_model=QuestionResponse, summary="Create a question with dynamic JSON payload")
def create_question(
    data: QuestionCreate,
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).create_question(data)


@router.put("/questions/{id}", response_model=QuestionResponse, summary="Update a question / payload")
def update_question(
    id: int,
    data: QuestionCreate,
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).update_question(id, data)


@router.delete("/questions/{id}", summary="Delete a question")
def delete_question(
    id: int,
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).delete_question(id)


# ==================== PROGRESS MANAGEMENT (SEQUENTIAL UNLOCK) ====================
@router.get(
    "/progress/me",
    response_model=List[ExerciseProgressResponse],
    summary="Lấy danh sách trạm người dùng hiện tại đã hoàn thành",
)
def get_my_exercise_progress(
    db: Session = Depends(get_exercise_db),
    user_id: int = Depends(get_current_user_id),
):
    return ExerciseService(db).get_my_progress(user_id)


@router.post(
    "/progress",
    response_model=ExerciseProgressResponse,
    summary="Lưu hoàn thành trạm bài tập (kiểm tra tuần tự toàn bộ trạm đứng trước)",
)
def save_exercise_progress(
    data: ExerciseProgressCreate,
    db: Session = Depends(get_exercise_db),
    user_id: int = Depends(get_current_user_id),
):
    return ExerciseService(db).save_progress(user_id, data)

# ==================== ADMIN STATS ====================
@router.get(
    "/admin/stats",
    summary="Lấy dữ liệu thống kê tổng quan & tiến độ Exercise cho Admin",
)
def get_exercise_admin_stats(
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    return ExerciseService(db).get_admin_stats()

# ==================== IMPORT EXCEL ====================
@router.get("/import/template", summary="Tải file Excel mẫu Import Bài tập")
def download_exercise_template(_admin: dict = Depends(get_current_admin)):
    stream = ExerciseImportService.generate_exercise_template()
    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=mau_import_bai_tap_exercise.xlsx"},
    )


@router.post("/import/bai-tap", summary="Import Trạm bài tập & Câu hỏi từ file Excel")
async def import_exercise_excel(
    file: UploadFile = File(...),
    db: Session = Depends(get_exercise_db),
    _admin: dict = Depends(get_current_admin),
):
    content = await file.read()
    return ExerciseImportService.import_exercise_excel(db, content)