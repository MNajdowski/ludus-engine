import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .routes import folders, projects, files, uploads, tables

@asynccontextmanager
async def manage_lifespan(app: FastAPI):
    yield

app = FastAPI(lifespan=manage_lifespan)

# Mount the uploads directory to serve files publicly
upload_path = os.path.join(os.getcwd(), "uploads")
if not os.path.exists(upload_path):
    os.makedirs(upload_path)

app.mount("/uploads", StaticFiles(directory=upload_path), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(projects.router)
app.include_router(folders.router)
app.include_router(files.router)
app.include_router(uploads.router)
app.include_router(tables.router)