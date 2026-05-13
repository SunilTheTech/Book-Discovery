# app/services/ingestion_service.py
"""
Reads a CSV file with the columns defined in book_content_template and:
  1. Upserts Author
  2. Upserts Book
  3. Inserts ContentMaster
  4. Upserts Hashtags
  5. Maps content_hashtags
  6. Indexes the document into Elasticsearch
"""
import io
import logging
from typing import BinaryIO

import pandas as pd
from sqlalchemy.orm import Session

from app.models.orm  import Author, Book, ContentMaster, Hashtag, content_hashtags
from app.db.elasticsearch import index_document

logger = logging.getLogger(__name__)

# Expected CSV columns (flexible — extras are ignored)
REQUIRED_COLS = {"book_name", "content", "content_type"}


def _get_or_create_author(db: Session, name: str) -> Author:
    name = name.strip()
    obj  = db.query(Author).filter(Author.name == name).first()
    if not obj:
        obj = Author(name=name)
        db.add(obj)
        db.flush()
    return obj


def _get_or_create_book(db: Session, title: str, author: Author, edition: str, language: str) -> Book:
    title   = title.strip()
    edition = (edition or "").strip() or None
    obj     = db.query(Book).filter(Book.title == title, Book.edition == edition).first()
    if not obj:
        obj = Book(title=title, author_id=author.id, edition=edition, language=language)
        db.add(obj)
        db.flush()
    return obj


def _upsert_hashtag(db: Session, tag: str) -> Hashtag:
    tag = tag.strip().lower()
    if not tag.startswith("#"):
        tag = f"#{tag}"
    obj = db.query(Hashtag).filter(Hashtag.tag == tag).first()
    if not obj:
        obj = Hashtag(tag=tag)
        db.add(obj)
        db.flush()
    return obj


def _parse_list_field(raw) -> list[str]:
    """Handle comma- or pipe-separated string fields."""
    if not raw or (isinstance(raw, float)):
        return []
    return [x.strip() for x in str(raw).replace("|", ",").split(",") if x.strip()]


def ingest_csv(file: BinaryIO, db: Session) -> dict:
    inserted = 0
    skipped  = 0
    errors   = 0

    try:
        df = pd.read_csv(io.BytesIO(file.read()) if hasattr(file, "read") else file)
    except Exception as exc:
        raise ValueError(f"Could not parse CSV: {exc}") from exc

    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

    missing = REQUIRED_COLS - set(df.columns)
    if missing:
        raise ValueError(f"CSV missing required columns: {missing}")

    df = df.where(pd.notnull(df), None)  # NaN → None

    for _, row in df.iterrows():
        try:
            author_name  = str(row.get("author") or "Unknown").strip()
            book_title   = str(row.get("book_name") or "Unknown").strip()
            edition      = str(row.get("edition")   or "").strip()
            language     = str(row.get("language")  or "en").strip()

            author = _get_or_create_author(db, author_name)
            book   = _get_or_create_book(db, book_title, author, edition, language)

            content_obj = ContentMaster(
                book_id      = book.id,
                chapter      = str(row.get("chapter") or "").strip() or None,
                page_number  = int(row["page_number"]) if row.get("page_number") else None,
                content_type = str(row.get("content_type", "topic")).strip().lower(),
                title        = str(row.get("title") or "").strip() or None,
                content      = str(row["content"]).strip(),
                summary      = str(row.get("summary") or "").strip() or None,
                language     = language,
            )
            db.add(content_obj)
            db.flush()  # get content_obj.id

            # ── Hashtags ──────────────────────────────────────────────────
            raw_tags = _parse_list_field(row.get("hashtags"))
            tag_objs = [_upsert_hashtag(db, t) for t in raw_tags]
            content_obj.hashtags = tag_objs

            # ── Keywords (stored separately in ES, not DB) ────────────────
            keywords = _parse_list_field(row.get("keywords"))

            db.flush()

            # ── Index to Elasticsearch ────────────────────────────────────
            doc = {
                "id":           content_obj.id,
                "book_id":      book.id,
                "book_name":    book.title,
                "author":       author.name,
                "chapter":      content_obj.chapter,
                "page_number":  content_obj.page_number,
                "content_type": content_obj.content_type,
                "title":        content_obj.title,
                "content":      content_obj.content,
                "summary":      content_obj.summary,
                "hashtags":     [t.tag for t in tag_objs],
                "keywords":     keywords,
                "language":     content_obj.language,
            }
            index_document(doc)

            inserted += 1

        except Exception as exc:
            logger.warning(f"Row error (skipping): {exc}")
            db.rollback()
            errors += 1
            continue

    db.commit()
    return {"inserted": inserted, "skipped": skipped, "errors": errors}
