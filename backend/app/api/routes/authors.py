# app/api/routes/authors.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.orm  import Author
from app.models.schemas import AuthorOut

router = APIRouter(prefix="/authors", tags=["Authors"])


@router.get("", response_model=List[AuthorOut])
def list_authors(db: Session = Depends(get_db)):
    return db.query(Author).order_by(Author.name).all()
