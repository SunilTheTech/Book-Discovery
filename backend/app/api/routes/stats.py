# app/api/routes/stats.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.orm  import Book, ContentMaster, Hashtag
from app.models.schemas import StatsResponse

router = APIRouter(prefix="/stats", tags=["Stats"])


@router.get("", response_model=StatsResponse)
def get_stats(db: Session = Depends(get_db)):
    return StatsResponse(
        books   = db.query(Book).count(),
        content = db.query(ContentMaster).count(),
        tags    = db.query(Hashtag).count(),
    )
