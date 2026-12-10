# Exercise/main.py
from fastapi import FastAPI
from database_exercise import engine, Base
from models.exercise_models import ChapterModel, LessonExerciseModel, QuestionModel
from routers import exercise_router

# Tự động tạo bảng trong database learning_exercise nếu chưa có
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Exercise Module - Minigames Service", version="1.0.0")

app.include_router(exercise_router.router)

@app.get("/")
def root():
    return {"message": "Exercise Service is running successfully!"}