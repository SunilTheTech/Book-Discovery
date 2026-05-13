# app/api/routes/search.py
from fastapi import APIRouter, Query, HTTPException
from typing import Optional
from app.services.search_service import search
from app.models.schemas import SearchResponse

router = APIRouter(prefix="/search", tags=["Search"])


@router.get("", response_model=SearchResponse)
def search_content(
    q:            Optional[str] = Query(None,  description="Free-text search"),
    tags:         Optional[str] = Query(None,  description="Comma-separated hashtags, e.g. #love,#peace"),
    content_type: Optional[str] = Query(None,  description="quote | story | doha | topic | question | example"),
    language:     Optional[str] = Query(None,  description="en | hi | ma"),
    page:         int           = Query(1,     ge=1),
    size:         int           = Query(20,    ge=1, le=100),
):
    tag_list = [t.strip() for t in tags.split(",") if t.strip()] if tags else []

    try:
        result = search(
            query        = q,
            tags         = tag_list,
            content_type = content_type,
            language     = language,
            page         = page,
            size         = size,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    return SearchResponse(
        results = result["results"],
        total   = result["total"],
        page    = page,
        size    = size,
        query   = q,
        tags    = tag_list,
    )
