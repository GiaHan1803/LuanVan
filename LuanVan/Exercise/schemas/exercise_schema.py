# Exercise/schemas/exercise_schema.py
from pydantic import BaseModel
from typing import Optional, Dict, Any, Literal
from datetime import datetime

LessonType = Literal["tu_vung", "ngu_phap"]
QuestionType = Literal["trac_nghiem", "sap_xep_cau"]


# --- CHAPTER SCHEMAS ---
class ChapterBase(BaseModel):
    name: str
    order_index: int = 0


class ChapterCreate(ChapterBase):
    pass


class ChapterResponse(ChapterBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- LESSON SCHEMAS ---
class LessonBase(BaseModel):
    chapter_id: int
    title: str
    logo: Optional[str] = None
    lesson_type: LessonType
    order_index: int = 0


class LessonCreate(LessonBase):
    pass


class LessonResponse(LessonBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- QUESTION & DYNAMIC PAYLOAD SCHEMAS ---
class QuestionBase(BaseModel):
    lesson_id: int
    question_type: QuestionType
    english_sentence: str
    vietnamese_sentence: str
    payload: Dict[str, Any]


class QuestionCreate(QuestionBase):
    pass


class QuestionResponse(QuestionBase):
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- PROGRESS SCHEMAS ---
class ExerciseProgressCreate(BaseModel):
    lesson_id: int


class ExerciseProgressResponse(BaseModel):
    user_id: int
    lesson_id: int
    is_completed: bool
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True