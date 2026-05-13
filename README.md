# 📖 Read By Interest — Book Discovery App

Search spiritual book content by hashtags, keywords, content type, and language.

## Tech Stack

| Layer         | Technology                          |
|---------------|-------------------------------------|
| Frontend      | React 18, Axios                     |
| Backend API   | Python 3.11, FastAPI, Uvicorn       |
| Primary DB    | PostgreSQL 16                       |
| Search Index  | Elasticsearch 8.12                  |
| ORM           | SQLAlchemy 2.0                      |
| Validation    | Pydantic v2                         |
| Containerised | Docker + Docker Compose             |

---

## Project Structure

```
book-discovery/
├── docker-compose.yml
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── .env
│   └── src/
│       ├── index.js
│       ├── index.css
│       ├── App.js
│       ├── services/
│       │   └── api.js              ← all HTTP calls
│       ├── hooks/
│       │   ├── useSearch.js        ← search state + debounce
│       │   └── useTags.js          ← tags + stats loader
│       └── components/
│           ├── Header.jsx
│           ├── Sidebar.jsx         ← filters + tag browser
│           ├── SearchBar.jsx
│           ├── ContentCard.jsx
│           ├── TagPill.jsx
│           └── ArchitecturePage.jsx
└── backend/
    ├── Dockerfile
    ├── requirements.txt
    ├── .env
    ├── scripts/
    │   ├── init_db.sql             ← manual DB bootstrap
    │   └── seed_from_csv.py        ← load CSV data
    └── app/
        ├── main.py                 ← FastAPI app + lifespan
        ├── config.py               ← settings from .env
        ├── db/
        │   ├── database.py         ← SQLAlchemy engine + session
        │   └── elasticsearch.py    ← ES client + index management
        ├── models/
        │   ├── orm.py              ← SQLAlchemy table models
        │   └── schemas.py          ← Pydantic request/response schemas
        ├── services/
        │   ├── search_service.py   ← ES query builder
        │   └── ingestion_service.py← CSV → DB → ES pipeline
        └── api/routes/
            ├── search.py           GET /api/search
            ├── books.py            GET /api/books, /api/books/:id
            ├── tags.py             GET /api/tags, /api/tags/popular
            ├── content.py          GET /api/content/:id
            ├── authors.py          GET /api/authors
            ├── stats.py            GET /api/stats
            └── ingest.py           POST /api/ingest/csv
```

---

## Quick Start — Docker (recommended)

```bash
# 1. Clone / unzip the project
cd book-discovery

# 2. Start all services (Postgres, Elasticsearch, backend, frontend)
docker-compose up --build

# 3. Load your CSV data (in a second terminal)
docker exec book_discovery_api \
  python scripts/seed_from_csv.py /path/to/book_content_template.csv

# Frontend:  http://localhost:3000
# API docs:  http://localhost:8000/docs
```

---

## Manual / Local Setup

### Prerequisites
- Node 20+
- Python 3.11+
- PostgreSQL 16 running locally
- Elasticsearch 8.x running locally

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env .env.local             # edit DATABASE_URL, ELASTICSEARCH_URL, etc.

# Start the API server
uvicorn app.main:app --reload --port 8000
```

The server auto-creates all PostgreSQL tables on first start.

### Seed data from CSV

```bash
# From inside the backend/ directory with venv active:
python scripts/seed_from_csv.py ../book_content_template.csv
```

### Frontend

```bash
cd frontend
npm install
npm start          # runs on http://localhost:3000
```

---

## API Reference

| Method | Endpoint                 | Description                                      |
|--------|--------------------------|--------------------------------------------------|
| GET    | `/api/search`            | `?q=&tags=&content_type=&language=&page=&size=`  |
| GET    | `/api/tags`              | All hashtags                                     |
| GET    | `/api/tags/popular`      | `?limit=20` — top tags by usage                  |
| GET    | `/api/books`             | All books                                        |
| GET    | `/api/books/:id`         | Single book                                      |
| GET    | `/api/content/:id`       | Single content item                              |
| GET    | `/api/authors`           | All authors                                      |
| GET    | `/api/stats`             | `{ books, content, tags }` counts                |
| POST   | `/api/ingest/csv`        | Upload CSV file to ingest                        |
| GET    | `/health`                | Health check                                     |
| GET    | `/docs`                  | Swagger UI                                       |

### Search example

```
GET /api/search?q=love&tags=%23spirituality,%23prem&content_type=quote&language=en&page=1&size=20
```

---

## CSV Template Columns

| Column        | Required | Example                          |
|---------------|----------|----------------------------------|
| `book_name`   | ✅       | Mere Hardev                      |
| `author`      |          | Sant Nirankari Mission           |
| `edition`     |          | 1st Edition                      |
| `language`    |          | en / hi / ma                     |
| `chapter`     |          | The Path of Love                 |
| `page_number` |          | 45                               |
| `content_type`| ✅       | quote / story / doha / topic ... |
| `title`       |          | Essence of Love                  |
| `content`     | ✅       | Full content text                |
| `summary`     |          | Short summary                    |
| `hashtags`    |          | #love,#spirituality,#satsang     |
| `keywords`    |          | love,growth,service              |

---

## Architecture Flow

```
CSV / API
    ↓
Ingestion Service (scripts/seed_from_csv.py or POST /api/ingest/csv)
    ↓
PostgreSQL  ←──── Source of Truth
    ↓  (CDC / direct call)
Processing Layer (NLP enrichment, tag generation, embeddings)
    ↓
Elasticsearch + Vector DB  ←──── Search index
    ↓
FastAPI (Python)  ←──── /api/* endpoints
    ↓
React Frontend  ←──── http://localhost:3000
```
