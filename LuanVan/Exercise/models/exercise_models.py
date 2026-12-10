# Exercise/models/exercise_models.py
from sqlalchemy import BigInteger, Column, Integer, String, Text, Boolean, ForeignKey, DateTime, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database_exercise import Base


class ChapterModel(Base):
    __tablename__ = "chuong"

    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    name = Column("ten", String(255), nullable=False)
    order_index = Column("thu_tu", Integer, nullable=False, default=0)
    created_at = Column("ngay_tao", DateTime, server_default=func.now())
    updated_at = Column("ngay_cap_nhat", DateTime, server_default=func.now(), onupdate=func.now())

    lessons = relationship("LessonExerciseModel", back_populates="chapter", cascade="all, delete-orphan")


class LessonExerciseModel(Base):
    __tablename__ = "bai_tap"

    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    chapter_id = Column("id_chuong", BigInteger, ForeignKey("chuong.id", ondelete="CASCADE", onupdate="CASCADE"), nullable=False)
    title = Column("tieu_de", String(255), nullable=False)
    logo = Column("logo", String(255), nullable=True)
    lesson_type = Column("loai_bai_tap", String(50), nullable=False)
    order_index = Column("thu_tu", Integer, nullable=False, default=0)
    created_at = Column("ngay_tao", DateTime, server_default=func.now())
    updated_at = Column("ngay_cap_nhat", DateTime, server_default=func.now(), onupdate=func.now())

    chapter = relationship("ChapterModel", back_populates="lessons")
    questions = relationship("QuestionModel", back_populates="lesson", cascade="all, delete-orphan")
    progress = relationship("ExerciseProgressModel", back_populates="lesson", cascade="all, delete-orphan")


class QuestionModel(Base):
    __tablename__ = "cau_hoi"

    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    lesson_id = Column("id_bai_tap", BigInteger, ForeignKey("bai_tap.id", ondelete="CASCADE", onupdate="CASCADE"), nullable=False)
    question_type = Column("loai_cau_hoi", String(50), nullable=False)
    english_sentence = Column("cau_tieng_anh", Text, nullable=False)
    vietnamese_sentence = Column("cau_tieng_viet", Text, nullable=False)
    payload = Column("du_lieu_cau_hoi", JSON, nullable=False)
    created_at = Column("ngay_tao", DateTime, server_default=func.now())
    updated_at = Column("ngay_cap_nhat", DateTime, server_default=func.now(), onupdate=func.now())

    lesson = relationship("LessonExerciseModel", back_populates="questions")


class ExerciseProgressModel(Base):
    __tablename__ = "tien_do_bai_tap"

    user_id = Column("id_nguoi_dung", BigInteger, primary_key=True, index=True, nullable=False)
    lesson_id = Column("id_bai_tap", BigInteger, ForeignKey("bai_tap.id", ondelete="CASCADE", onupdate="CASCADE"), primary_key=True, nullable=False)
    is_completed = Column("da_hoan_thanh", Boolean, nullable=False, default=False)
    completed_at = Column("ngay_hoan_thanh", DateTime, nullable=True)
    updated_at = Column("ngay_cap_nhat", DateTime, server_default=func.now(), onupdate=func.now())

    lesson = relationship("LessonExerciseModel", back_populates="progress")