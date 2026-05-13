-- scripts/init_db.sql
-- Run this once against your PostgreSQL database to bootstrap the schema.
-- Alternatively, the FastAPI app auto-creates tables via SQLAlchemy on startup.

CREATE TABLE IF NOT EXISTS authors (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS books (
    id         SERIAL PRIMARY KEY,
    title      VARCHAR(500) NOT NULL,
    author_id  INTEGER REFERENCES authors(id) ON DELETE SET NULL,
    edition    VARCHAR(100),
    language   VARCHAR(10),
    created_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT uq_book_title_edition UNIQUE (title, edition)
);

CREATE TABLE IF NOT EXISTS content_master (
    id           SERIAL PRIMARY KEY,
    book_id      INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    chapter      VARCHAR(500),
    page_number  INTEGER,
    content_type VARCHAR(50) NOT NULL,
    title        VARCHAR(500),
    content      TEXT NOT NULL,
    summary      TEXT,
    language     VARCHAR(10) DEFAULT 'en',
    created_at   TIMESTAMP DEFAULT NOW(),
    updated_at   TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hashtags (
    id  SERIAL PRIMARY KEY,
    tag VARCHAR(200) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS content_hashtags (
    content_id INTEGER NOT NULL REFERENCES content_master(id) ON DELETE CASCADE,
    hashtag_id INTEGER NOT NULL REFERENCES hashtags(id)       ON DELETE CASCADE,
    PRIMARY KEY (content_id, hashtag_id)
);

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(255) NOT NULL,
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    google_id     VARCHAR(255) UNIQUE,
    auth_provider VARCHAR(50) NOT NULL DEFAULT 'local',
    is_active     BOOLEAN DEFAULT TRUE,
    created_at    TIMESTAMP DEFAULT NOW(),
    updated_at    TIMESTAMP DEFAULT NOW()
);

-- Index for fast hashtag lookups
CREATE INDEX IF NOT EXISTS idx_hashtag_tag          ON hashtags(tag);
CREATE INDEX IF NOT EXISTS idx_content_book_id      ON content_master(book_id);
CREATE INDEX IF NOT EXISTS idx_content_type         ON content_master(content_type);
CREATE INDEX IF NOT EXISTS idx_content_language     ON content_master(language);
CREATE INDEX IF NOT EXISTS idx_content_hashtags_cid ON content_hashtags(content_id);
CREATE INDEX IF NOT EXISTS idx_content_hashtags_hid ON content_hashtags(hashtag_id);
