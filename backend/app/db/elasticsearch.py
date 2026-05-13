# app/db/elasticsearch.py
from elasticsearch import Elasticsearch, NotFoundError
from app.config import get_settings
import logging

logger   = logging.getLogger(__name__)
settings = get_settings()

# ── Singleton client ───────────────────────────────────────────────────────
_es_client: Elasticsearch | None = None


def get_es() -> Elasticsearch:
    global _es_client
    if _es_client is None:
        _es_client = Elasticsearch(
            settings.elasticsearch_url,
            request_timeout=30,
            retry_on_timeout=True,
            max_retries=3,
        )
    return _es_client


# ── Index mapping ──────────────────────────────────────────────────────────
INDEX_MAPPING = {
    "mappings": {
        "properties": {
            "id":           {"type": "integer"},
            "book_id":      {"type": "integer"},
            "book_name":    {"type": "text",    "analyzer": "standard", "fields": {"keyword": {"type": "keyword"}}},
            "author":       {"type": "text",    "analyzer": "standard", "fields": {"keyword": {"type": "keyword"}}},
            "chapter":      {"type": "text",    "analyzer": "standard"},
            "page_number":  {"type": "integer"},
            "content_type": {"type": "keyword"},
            "title":        {"type": "text",    "analyzer": "standard", "boost": 2},
            "content":      {"type": "text",    "analyzer": "standard"},
            "summary":      {"type": "text",    "analyzer": "standard"},
            "hashtags":     {"type": "keyword"},
            "keywords":     {"type": "keyword"},
            "language":     {"type": "keyword"},
            "created_at":   {"type": "date"},
        }
    },
    "settings": {
        "number_of_shards":   1,
        "number_of_replicas": 0,
        "analysis": {
            "analyzer": {
                "standard": {
                    "type":      "standard",
                    "stopwords": "_english_",
                }
            }
        }
    }
}


def ensure_index():
    """Create the ES index if it does not already exist."""
    es = get_es()
    index = settings.elasticsearch_index
    try:
        if not es.indices.exists(index=index):
            es.indices.create(index=index, body=INDEX_MAPPING)
            logger.info(f"Created Elasticsearch index: {index}")
        else:
            logger.info(f"Elasticsearch index already exists: {index}")
    except Exception as exc:
        logger.error(f"Failed to ensure ES index: {exc}")
        raise


def index_document(doc: dict):
    """Index or update a single content document."""
    es = get_es()
    es.index(
        index=settings.elasticsearch_index,
        id=doc["id"],
        document=doc,
    )


def delete_document(doc_id: int):
    """Remove a document from the index."""
    es = get_es()
    try:
        es.delete(index=settings.elasticsearch_index, id=doc_id)
    except NotFoundError:
        pass
