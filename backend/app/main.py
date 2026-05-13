# app/main.py
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.db.database import Base, engine
from app.db.elasticsearch import ensure_index

# ── Routes ─────────────────────────────────────────────────────────────────
from app.api.routes.search  import router as search_router
from app.api.routes.books   import router as books_router
from app.api.routes.tags    import router as tags_router
from app.api.routes.content import router as content_router
from app.api.routes.authors import router as authors_router
from app.api.routes.stats   import router as stats_router
from app.api.routes.ingest  import router as ingest_router

logging.basicConfig(level=logging.INFO)
logger   = logging.getLogger(__name__)
settings = get_settings()


# ── Lifespan: startup / shutdown ───────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting up — creating DB tables...")
    Base.metadata.create_all(bind=engine)

    logger.info("Ensuring Elasticsearch index...")
    try:
        ensure_index()
    except Exception as exc:
        logger.warning(f"Elasticsearch not reachable at startup: {exc}")

    yield  # app is running

    logger.info("Shutting down.")


# ── App ────────────────────────────────────────────────────────────────────
app = FastAPI(
    title       = "Book Discovery API",
    description = "Search books by tags, keywords, content type and language",
    version     = "1.0.0",
    lifespan    = lifespan,
)

# ── CORS ───────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins     = settings.origins_list,
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)

# ── Register routers under /api prefix ─────────────────────────────────────
PREFIX = "/api"
app.include_router(search_router,  prefix=PREFIX)
app.include_router(books_router,   prefix=PREFIX)
app.include_router(tags_router,    prefix=PREFIX)
app.include_router(content_router, prefix=PREFIX)
app.include_router(authors_router, prefix=PREFIX)
app.include_router(stats_router,   prefix=PREFIX)
app.include_router(ingest_router,  prefix=PREFIX)


# ── Health check ───────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
def health():
    return {"status": "ok", "version": "1.0.0"}


@app.get("/", tags=["Health"])
def root():
    return {"message": "Book Discovery API — visit /docs for Swagger UI"}
