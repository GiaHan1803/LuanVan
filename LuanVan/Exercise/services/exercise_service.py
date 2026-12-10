# Exercise/services/exercise_service.py
from datetime import datetime, timezone
from fastapi import HTTPException
from sqlalchemy.orm import Session
from typing import List

from repositories.exercise_repository import ExerciseRepository
from schemas.exercise_schema import (
    ChapterCreate,
    LessonCreate,
    QuestionCreate,
    ExerciseProgressCreate,
)


class ExerciseService:
    def __init__(self, db: Session):
        self.repo = ExerciseRepository(db)

    # --- CHAPTER ---
    def get_all_chapters(self):
        return self.repo.get_all_chapters()

    def create_chapter(self, data: ChapterCreate):
        return self.repo.create_chapter(data.model_dump())

    def update_chapter(self, chapter_id: int, data: ChapterCreate):
        chapter = self.repo.get_chapter_by_id(chapter_id)
        if not chapter:
            raise HTTPException(status_code=404, detail="Chapter not found")
        return self.repo.update_chapter(chapter, data.model_dump())

    def delete_chapter(self, chapter_id: int):
        chapter = self.repo.get_chapter_by_id(chapter_id)
        if not chapter:
            raise HTTPException(status_code=404, detail="Chapter not found")
        self.repo.delete_chapter(chapter)
        return {"message": "Chapter deleted successfully"}

    # --- LESSON ---
    def get_all_lessons(self):
        return self.repo.get_all_lessons()

    def get_lessons_by_chapter(self, chapter_id: int):
        return self.repo.get_lessons_by_chapter(chapter_id)

    def create_lesson(self, data: LessonCreate):
        chapter = self.repo.get_chapter_by_id(data.chapter_id)
        if not chapter:
            raise HTTPException(status_code=404, detail="Chapter not found")
        return self.repo.create_lesson(data.model_dump())

    def update_lesson(self, lesson_id: int, data: LessonCreate):
        lesson = self.repo.get_lesson_by_id(lesson_id)
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")
        chapter = self.repo.get_chapter_by_id(data.chapter_id)
        if not chapter:
            raise HTTPException(status_code=404, detail="Chapter not found")
        return self.repo.update_lesson(lesson, data.model_dump())

    def delete_lesson(self, lesson_id: int):
        lesson = self.repo.get_lesson_by_id(lesson_id)
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")
        self.repo.delete_lesson(lesson)
        return {"message": "Lesson deleted successfully"}

    # --- QUESTION ---
    def get_all_questions(self):
        return self.repo.get_all_questions()

    def get_questions_by_lesson(self, lesson_id: int):
        return self.repo.get_questions_by_lesson(lesson_id)

    def create_question(self, data: QuestionCreate):
        lesson = self.repo.get_lesson_by_id(data.lesson_id)
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")
        return self.repo.create_question(data.model_dump())

    def update_question(self, question_id: int, data: QuestionCreate):
        question = self.repo.get_question_by_id(question_id)
        if not question:
            raise HTTPException(status_code=404, detail="Question not found")
        lesson = self.repo.get_lesson_by_id(data.lesson_id)
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")
        return self.repo.update_question(question, data.model_dump())

    def delete_question(self, question_id: int):
        question = self.repo.get_question_by_id(question_id)
        if not question:
            raise HTTPException(status_code=404, detail="Question not found")
        self.repo.delete_question(question)
        return {"message": "Question deleted successfully"}

    # --- PROGRESS ---
    def get_my_progress(self, user_id: int):
        return self.repo.get_completed_progress_by_user(user_id)

    def save_progress(self, user_id: int, data: ExerciseProgressCreate):
        ordered_ids: List[int] = self.repo.get_ordered_lesson_ids()
        if data.lesson_id not in ordered_ids:
            raise HTTPException(status_code=404, detail="Không tìm thấy trạm bài tập")

        existing = self.repo.get_progress(user_id, data.lesson_id)
        if existing and existing.is_completed:
            return existing

        idx = ordered_ids.index(data.lesson_id)
        if idx > 0:
            required_prev_ids = ordered_ids[:idx]
            completed_prev_count = self.repo.count_completed_in_lessons(user_id, required_prev_ids)
            if completed_prev_count < len(required_prev_ids):
                raise HTTPException(
                    status_code=403,
                    detail="Bạn cần hoàn thành đầy đủ các trạm trước đó để mở khóa trạm này!",
                )

        now_naive = datetime.now(timezone.utc).replace(tzinfo=None)
        completed_at = existing.completed_at if (existing and existing.completed_at) else now_naive
        return self.repo.save_completed_progress(user_id, data.lesson_id, existing, completed_at)


    # --- ADMIN STATS ---
    def get_admin_stats(self):
        chapters = self.repo.get_all_chapters()
        lessons = self.repo.get_all_lessons()
        total_questions = self.repo.count_questions()
        completed_progress = self.repo.get_all_completed_progress()

        return {
            "total_chapters": len(chapters),
            "total_stations": len(lessons),
            "total_questions": total_questions,
            "chapters": [
                {
                    "id": c.id,
                    "name": c.name,
                    "order_index": c.order_index,
                }
                for c in chapters
            ],
            "stations": [
                {
                    "id": l.id,
                    "chapter_id": l.chapter_id,
                    "title": l.title,
                    "lesson_type": l.lesson_type,
                    "order_index": l.order_index,
                }
                for l in lessons
            ],
            "progress": [
                {
                    "user_id": p.user_id,
                    "lesson_id": p.lesson_id,
                    "completed_at": p.completed_at.isoformat() if p.completed_at else (
                        p.updated_at.isoformat() if p.updated_at else None
                    ),
                }
                for p in completed_progress
            ],
        }