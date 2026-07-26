from contextlib import asynccontextmanager
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/bmp",
    "image/tiff",
}


@asynccontextmanager
async def lifespan(_: FastAPI):
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    yield


app = FastAPI(title="Handwriting Beautifier API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/beautify")
async def beautify(image: UploadFile = File(...)) -> FileResponse:
    if not image.content_type or image.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Upload must be an image (JPEG, PNG, WebP, GIF, BMP, or TIFF).",
        )

    suffix = Path(image.filename or "upload").suffix or ".png"
    saved_path = UPLOAD_DIR / f"{uuid4().hex}{suffix}"

    contents = await image.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    saved_path.write_bytes(contents)

    return FileResponse(
        path=saved_path,
        media_type=image.content_type,
        filename=image.filename or saved_path.name,
    )
