# Exercise/repositories/exercise_repository.py
from sqlalchemy.orm import Session
from typing import List, Optional
from models.exercise_models import (
    ChapterModel,
    LessonExerciseModel,
    QuestionModel,
    ExerciseProgressModel,
)


class ExerciseRepository:
    def __init__(self, db: Session):
        self.db = db

    # --- CHAPTER ---
    def get_all_chapters(self) -> List[ChapterModel]:
        return (
            self.db.query(ChapterModel)
            .order_by(ChapterModel.order_index.asc(), ChapterModel.id.asc())
            .all()
        )

    def get_chapter_by_id(self, chapter_id: int) -> Optional[ChapterModel]:
        return self.db.query(ChapterModel).filter(ChapterModel.id == chapter_id).first()

    def create_chapter(self, data: dict) -> ChapterModel:
        chapter = ChapterModel(**data)
        self.db.add(chapter)
        self.db.commit()
        self.db.refresh(chapter)
        return chapter

    def update_chapter(self, chapter: ChapterModel, data: dict) -> ChapterModel:
        for key, value in data.items():
            setattr(chapter, key, value)
        self.db.commit()
        self.db.refresh(chapter)
        return chapter

    def delete_chapter(self, chapter: ChapterModel) -> None:
        self.db.delete(chapter)
        self.db.commit()

    # --- LESSON ---
    def get_all_lessons(self) -> List[LessonExerciseModel]:
        return (
            self.db.query(LessonExerciseModel)
            .order_by(
                LessonExerciseModel.chapter_id.asc(),
                LessonExerciseModel.order_index.asc(),
                LessonExerciseModel.id.asc(),
            )
            .all()
        )

    def get_lessons_by_chapter(self, chapter_id: int) -> List[LessonExerciseModel]:
        return (
            self.db.query(LessonExerciseModel)
            .filter(LessonExerciseModel.chapter_id == chapter_id)
            .order_by(LessonExerciseModel.order_index.asc(), LessonExerciseModel.id.asc())
            .all()
        )

    def get_lesson_by_id(self, lesson_id: int) -> Optional[LessonExerciseModel]:
        return self.db.query(LessonExerciseModel).filter(LessonExerciseModel.id == lesson_id).first()

    def get_ordered_lesson_ids(self) -> List[int]:
        rows = (
            self.db.query(LessonExerciseModel.id)
            .join(ChapterModel, LessonExerciseModel.chapter_id == ChapterModel.id)
            .order_by(
                ChapterModel.order_index.asc(),
                ChapterModel.id.asc(),
                LessonExerciseModel.order_index.asc(),
                LessonExerciseModel.id.asc(),
            )
            .all()
        )
        return [int(row[0]) for row in rows]

    def create_lesson(self, data: dict) -> LessonExerciseModel:
        lesson = LessonExerciseModel(**data)
        self.db.add(lesson)
        self.db.commit()
        self.db.refresh(lesson)
        return lesson

    def update_lesson(self, lesson: LessonExerciseModel, data: dict) -> LessonExerciseModel:
        for key, value in data.items():
            setattr(lesson, key, value)
        self.db.commit()
        self.db.refresh(lesson)
        return lesson

    def delete_lesson(self, lesson: LessonExerciseModel) -> None:
        self.db.delete(lesson)
        self.db.commit()

    # --- QUESTION ---
    def get_all_questions(self) -> List[QuestionModel]:
        return self.db.query(QuestionModel).order_by(QuestionModel.id.asc()).all()

    def get_questions_by_lesson(self, lesson_id: int) -> List[QuestionModel]:
        return (
            self.db.query(QuestionModel)
            .filter(QuestionModel.lesson_id == lesson_id)
            .order_by(QuestionModel.id.asc())
            .all()
        )

    def get_question_by_id(self, question_id: int) -> Optional[QuestionModel]:
        return self.db.query(QuestionModel).filter(QuestionModel.id == question_id).first()

    def create_question(self, data: dict) -> QuestionModel:
        question = QuestionModel(**data)
        self.db.add(question)
        self.db.commit()
        self.db.refresh(question)
        return question

    def update_question(self, question: QuestionModel, data: dict) -> QuestionModel:
        for key, value in data.items():
            setattr(question, key, value)
        self.db.commit()
        self.db.refresh(question)
        return question

    def delete_question(self, question: QuestionModel) -> None:
        self.db.delete(question)
        self.db.commit()

    # --- PROGRESS ---
    def get_completed_progress_by_user(self, user_id: int) -> List[ExerciseProgressModel]:
        return (
            self.db.query(ExerciseProgressModel)
            .filter(
                ExerciseProgressModel.user_id == user_id,
                ExerciseProgressModel.is_completed == True,
            )
            .all()
        )

    def get_progress(self, user_id: int, lesson_id: int) -> Optional[ExerciseProgressModel]:
        return (
            self.db.query(ExerciseProgressModel)
            .filter(
                ExerciseProgressModel.user_id == user_id,
                ExerciseProgressModel.lesson_id == lesson_id,
            )
            .first()
        )

    def count_completed_in_lessons(self, user_id: int, lesson_ids: List[int]) -> int:
        if not lesson_ids:
            return 0
        return (
            self.db.query(ExerciseProgressModel)
            .filter(
                ExerciseProgressModel.user_id == user_id,
                ExerciseProgressModel.lesson_id.in_(lesson_ids),
                ExerciseProgressModel.is_completed == True,
            )
            .count()
        )

    def save_completed_progress(
        self,
        user_id: int,
        lesson_id: int,
        existing: Optional[ExerciseProgressModel],
        completed_at,
    ) -> ExerciseProgressModel:
        if existing:
            existing.is_completed = True
            existing.completed_at = completed_at
            record = existing
        else:
            record = ExerciseProgressModel(
                user_id=user_id,
                lesson_id=lesson_id,
                is_completed=True,
                completed_at=completed_at,
            )
            self.db.add(record)

        self.db.commit()
        self.db.refresh(record)
        return record

    def count_questions(self) -> int:
        return self.db.query(QuestionModel).count()

    def get_all_completed_progress(self) -> List[ExerciseProgressModel]:
        return (
            self.db.query(ExerciseProgressModel)
            .filter(ExerciseProgressModel.is_completed == True)
            .all()
        )