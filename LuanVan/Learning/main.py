# Trong file main.py của thư mục Learning
from fastapi import FastAPI
from database_learning import engine as learning_engine
from models.learning_models import Base as learning_base
from routers import learning_router

app = FastAPI(title="Learning Module - FastAPI")

# Tự động tạo bảng trên database learning
learning_base.metadata.create_all(bind=learning_engine)

# Đăng ký router
app.include_router(learning_router.router)

@app.get("/")
def root():
    return {"message": "Learning Service is running successfully!"}