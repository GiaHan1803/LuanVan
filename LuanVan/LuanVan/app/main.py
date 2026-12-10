from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth_router

app = FastAPI(
    title="Tiếng Anh cùng Hanne - FastAPI Backend",
    version="1.0.0"
)

# Cấu hình CORS cho phép React frontend gọi API thoải mái
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)

@app.get("/")
async def root():
    return {"message": "Welcome to Hanne English FastAPI Backend!"}