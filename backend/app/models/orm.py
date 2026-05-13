# app/models/orm.py
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean,
    DateTime, ForeignKey, UniqueConstraint, Table
)
from sqlalchemy.orm import relationship
from app.db.database import Base

# ── Many-to-many join table: content <-> hashtags ──────────────────────────
content_hashtags = Table(
    "content_hashtags",
    Base.metadata,
    Column("content_id", Integer, ForeignKey("content_master.id", ondelete="CASCADE"), primary_key=True),
    Column("hashtag_id", Integer, ForeignKey("hashtags.id",        ondelete="CASCADE"), primary_key=True),
)


class Author(Base):
    __tablename__ = "authors"

    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String(255), unique=True, nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    books = relationship("Book", back_populates="author")


class Book(Base):
    __tablename__ = "books"

    id         = Column(Integer, primary_key=True, index=True)
    title      = Column(String(500), nullable=False, index=True)
    author_id  = Column(Integer, ForeignKey("authors.id", ondelete="SET NULL"), nullable=True)
    edition    = Column(String(100), nullable=True)
    language   = Column(String(10),  nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    author   = relationship("Author", back_populates="books")
    contents = relationship("ContentMaster", back_populates="book")

    __table_args__ = (
        UniqueConstraint("title", "edition", name="uq_book_title_edition"),
    )


class ContentMaster(Base):
    __tablename__ = "content_master"

    id           = Column(Integer, primary_key=True, index=True)
    book_id      = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=False)
    chapter      = Column(String(500), nullable=True)
    page_number  = Column(Integer,     nullable=True)
    content_type = Column(String(50),  nullable=False)   # quote | story | doha | topic | question | example
    title        = Column(String(500), nullable=True)
    content      = Column(Text,        nullable=False)
    summary      = Column(Text,        nullable=True)
    language     = Column(String(10),  nullable=True, default="en")
    created_at   = Column(DateTime,    default=datetime.utcnow)
    updated_at   = Column(DateTime,    default=datetime.utcnow, onupdate=datetime.utcnow)

    book     = relationship("Book",    back_populates="contents")
    hashtags = relationship("Hashtag", secondary=content_hashtags, back_populates="contents")


class Hashtag(Base):
    __tablename__ = "hashtags"

    id  = Column(Integer, primary_key=True, index=True)
    tag = Column(String(200), unique=True, nullable=False, index=True)

    contents = relationship("ContentMaster", secondary=content_hashtags, back_populates="hashtags")


class User(Base):
    __tablename__ = "users"

    id            = Column(Integer, primary_key=True, index=True)
    name          = Column(String(255), nullable=False)
    email         = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=True)          # null for OAuth users
    google_id     = Column(String(255), nullable=True, unique=True)
    auth_provider = Column(String(50),  nullable=False, default="local")  # local | google
    is_active     = Column(Boolean, default=True)
    created_at    = Column(DateTime, default=datetime.utcnow)
    updated_at    = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
