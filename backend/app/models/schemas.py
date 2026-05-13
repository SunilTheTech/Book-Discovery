# app/models/schemas.py
from __future__ import annotations
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


# ── Author ────────────────────────────────────────────────────────────────
class AuthorOut(BaseModel):
    id:   int
    name: str
    model_config = {"from_attributes": True}


# ── Book ──────────────────────────────────────────────────────────────────
class BookOut(BaseModel):
    id:         int
    title:      str
    edition:    Optional[str]
    language:   Optional[str]
    author:     Optional[AuthorOut]
    created_at: datetime
    model_config = {"from_attributes": True}


# ── Hashtag ───────────────────────────────────────────────────────────────
class HashtagOut(BaseModel):
    id:  int
    tag: str
    model_config = {"from_attributes": True}


# ── Content ───────────────────────────────────────────────────────────────
class ContentOut(BaseModel):
    id:           int
    book_id:      int
    book_name:    str                       # resolved from relationship
    author:       str                       # resolved from relationship
    chapter:      Optional[str]
    page_number:  Optional[int]
    content_type: str
    title:        Optional[str]
    content:      str
    summary:      Optional[str]
    hashtags:     List[str] = []
    keywords:     List[str] = []           # derived / from ES index
    language:     Optional[str]
    model_config = {"from_attributes": True}


# ── Search ────────────────────────────────────────────────────────────────
class SearchResponse(BaseModel):
    results: List[ContentOut]
    total:   int
    page:    int
    size:    int
    query:   Optional[str]
    tags:    List[str] = []


# ── Tags ──────────────────────────────────────────────────────────────────
class TagsResponse(BaseModel):
    tags:  List[str]
    total: int


class PopularTag(BaseModel):
    tag:   str
    count: int


class PopularTagsResponse(BaseModel):
    tags: List[PopularTag]


# ── Stats ─────────────────────────────────────────────────────────────────
class StatsResponse(BaseModel):
    books:   int
    content: int
    tags:    int


# ── User / Auth ───────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    name:     str         = Field(..., min_length=1)
    email:    EmailStr
    password: str         = Field(..., min_length=6)

class UserOut(BaseModel):
    id:            int
    name:          str
    email:         str
    auth_provider: str
    is_active:     bool
    created_at:    datetime
    model_config = {"from_attributes": True}

class LoginRequest(BaseModel):
    email:    EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    user:         UserOut


# ── CSV Ingestion ─────────────────────────────────────────────────────────
class IngestResponse(BaseModel):
    message:  str
    inserted: int
    skipped:  int
    errors:   int
