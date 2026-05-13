# app/api/routes/tags.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.models.orm  import Hashtag, content_hashtags
from app.models.schemas import TagsResponse, PopularTagsResponse, PopularTag

router = APIRouter(prefix="/tags", tags=["Tags"])


@router.get("", response_model=TagsResponse)
def list_tags(db: Session = Depends(get_db)):
    tags = db.query(Hashtag.tag).order_by(Hashtag.tag).all()
    tag_list = [t[0] for t in tags]
    return TagsResponse(tags=tag_list, total=len(tag_list))


@router.get("/popular", response_model=PopularTagsResponse)
def popular_tags(
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Hashtag.tag, func.count(content_hashtags.c.content_id).label("cnt"))
        .join(content_hashtags, content_hashtags.c.hashtag_id == Hashtag.id)
        .group_by(Hashtag.tag)
        .order_by(func.count(content_hashtags.c.content_id).desc())
        .limit(limit)
        .all()
    )
    return PopularTagsResponse(tags=[PopularTag(tag=r[0], count=r[1]) for r in rows])
