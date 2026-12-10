import os
import httpx
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

# Danh sách ứng viên cho từng microservice (Hỗ trợ cả môi trường Docker và Localhost)
CANDIDATE_REGISTRY = {
    "auth": [
        os.getenv("AUTH_SERVICE_URL"),
        "http://auth_service:8000",   # Môi trường Docker network
        "http://127.0.0.1:8000",      # Môi trường Localhost (chạy trực tiếp)
        "http://localhost:8000",
    ],
    "exercise": [
        os.getenv("EXERCISE_SERVICE_URL"),
        "http://exercise_service:8000", # Môi trường Docker network
        "http://127.0.0.1:8001",        # Môi trường Localhost
        "http://localhost:8001",
    ],
    "learning": [
        os.getenv("LEARNING_SERVICE_URL"),
        "http://learning_service:8000", # Môi trường Docker network
        "http://127.0.0.1:8002",        # Môi trường Localhost
        "http://localhost:8002",
    ]
}

# Bộ nhớ đệm URL đang hoạt động tốt nhất cho mỗi service
ACTIVE_SERVICE_CACHE = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http_client = httpx.AsyncClient(timeout=15.0)
    yield
    await app.state.http_client.aclose()

app = FastAPI(title="API Gateway (Cổng 9000)", lifespan=lifespan)

# Cho phép CORS linh hoạt cho mọi frontend (kể cả localhost:5173 / 127.0.0.1:5173) kèm Credentials
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def gateway_root():
    return {
        "status": "online",
        "message": "Hanne English API Gateway running on port 9000",
        "active_cache": ACTIVE_SERVICE_CACHE
    }

@app.api_route("/api/{service_name}/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"])
async def gateway_proxy(service_name: str, path: str, request: Request):
    if service_name not in CANDIDATE_REGISTRY:
        return Response(
            content=f'{{"error": "Service \'{service_name}\' not found"}}'.encode(),
            status_code=404,
            media_type="application/json"
        )

    # Lấy danh sách URL ứng viên (Ưu tiên URL đã kết nối thành công trước đó)
    candidates = [c for c in CANDIDATE_REGISTRY[service_name] if c]
    if service_name in ACTIVE_SERVICE_CACHE and ACTIVE_SERVICE_CACHE[service_name] in candidates:
        candidates.remove(ACTIVE_SERVICE_CACHE[service_name])
        candidates.insert(0, ACTIVE_SERVICE_CACHE[service_name])

    body = await request.body()
    headers = dict(request.headers)
    headers.pop("host", None)

    # Loại bỏ content-length nếu request không có body để tránh lỗi httpx
    if not body and "content-length" in headers:
        headers.pop("content-length", None)

    client: httpx.AsyncClient = request.app.state.http_client

    last_error = None
    for base_url in candidates:
        target_url = f"{base_url}/api/{service_name}/{path}"
        try:
            response = await client.request(
                method=request.method,
                url=target_url,
                headers=headers,
                content=body if body else None,
                params=request.query_params
            )
            
            # Ghi nhớ URL kết nối thành công
            ACTIVE_SERVICE_CACHE[service_name] = base_url

            # Loại bỏ các header xung đột và header CORS từ service con để Gateway tự quản lý CORS
            excluded_headers = {
                "content-encoding", "content-length", "transfer-encoding", "connection",
                "access-control-allow-origin", "access-control-allow-credentials",
                "access-control-allow-methods", "access-control-allow-headers",
                "access-control-expose-headers"
            }
            response_headers = {k: v for k, v in response.headers.items() if k.lower() not in excluded_headers}

            return Response(content=response.content, status_code=response.status_code, headers=response_headers)

        except (httpx.ConnectError, httpx.ConnectTimeout, httpx.NetworkError) as e:
            last_error = e
            continue

    return Response(
        content=f'{{"error": "Service \'{service_name}\' is offline or unreachable across candidates {candidates}", "details": "{str(last_error)}"}}'.encode(),
        status_code=503,
        media_type="application/json"
    )