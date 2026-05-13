# app/api/routes/content.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.db.database import get_db
from app.models.orm  import ContentMaster
from app.models.schemas import ContentOut

router = APIRouter(prefix="/content", tags=["Content"])


def _serialize(c: ContentMaster) -> ContentOut:
    return ContentOut(
        id           = c.id,
        book_id      = c.book_id,
        book_name    = c.book.title if c.book else "",
        author       = c.book.author.name if (c.book and c.book.author) else "",
        chapter      = c.chapter,
        page_number  = c.page_number,
        content_type = c.content_type,
        title        = c.title,
        content      = c.content,
        summary      = c.summary,
        hashtags     = [h.tag for h in c.hashtags],
        keywords     = [],
        language     = c.language,
    )


@router.get("/{content_id}", response_model=ContentOut)
def get_content(content_id: int, db: Session = Depends(get_db)):
    obj = (
        db.query(ContentMaster)
        .options(
            joinedload(ContentMaster.book).joinedload(ContentMaster.book.property.mapper.class_.author),
            joinedload(ContentMaster.hashtags),
        )
        .filter(ContentMaster.id == content_id)
        .first()
    )
    if not obj:
        raise HTTPException(status_code=404, detail="Content not found")
    return _serialize(obj)
