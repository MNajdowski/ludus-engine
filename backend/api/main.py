from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routes import folders, projects, files

@asynccontextmanager
async def manage_lifespan(app: FastAPI):
    yield

app = FastAPI(lifespan=manage_lifespan)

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