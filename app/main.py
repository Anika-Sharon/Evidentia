
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import create_tables
from app.database import models

from app.routes.documents import router as documents_router
from app.routes.query import router as query_router
from app.routes.contradictions import router as contradictions_router
from app.routes.graph import router as graph_router
from app.routes.timeline import router as timeline_router


app = FastAPI(
    title="EVIDENTIA API",
    description="AI-powered document intelligence and evidence analysis",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.on_event("startup")
def startup():
    create_tables()


@app.get("/")
def home():
    return {
        "message": "EVIDENTIA Backend is running!",
        "status": "success"
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}


app.include_router(documents_router)
app.include_router(query_router)
app.include_router(contradictions_router)
app.include_router(graph_router)
app.include_router(timeline_router)
