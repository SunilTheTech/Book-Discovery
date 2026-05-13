# app/api/routes/books.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List

from app.db.database import get_db
from app.models.orm  import Book
from app.models.schemas import BookOut

router = APIRouter(prefix="/books", tags=["Books"])


@router.get("", response_model=List[BookOut])
def list_books(db: Session = Depends(get_db)):
    return (
        db.query(Book)
        .options(joinedload(Book.author))
        .order_by(Book.title)
        .all()
    )


@router.get("/{book_id}", response_model=BookOut)
def get_book(book_id: int, db: Session = Depends(get_db)):
    book = (
        db.query(Book)
        .options(joinedload(Book.author))
        .filter(Book.id == book_id)
        .first()
    )
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return book
