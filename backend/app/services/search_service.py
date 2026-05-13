# app/services/search_service.py
from typing import Optional
from app.db.elasticsearch import get_es
from app.config import get_settings
import logging

logger   = logging.getLogger(__name__)
settings = get_settings()


def build_es_query(
    query:        Optional[str],
    tags:         list[str],
    content_type: Optional[str],
    language:     Optional[str],
    page:         int,
    size:         int,
) -> dict:
    """
    Build the Elasticsearch request body.
    Strategy:
      - multi_match across title (^3), content, summary, keywords for the text query
      - terms filter on hashtags (OR logic — any matching tag)
      - term filters for content_type and language
    """
    must_clauses   = []
    filter_clauses = []

    # ── Full-text query ──────────────────────────────────────────────────
    if query and query.strip():
        must_clauses.append({
            "multi_match": {
                "query":  query.strip(),
                "fields": ["title^3", "content", "summary", "keywords", "book_name", "author"],
                "type":   "best_fields",
                "fuzziness": "AUTO",
            }
        })

    # ── Tag filter (OR — any of the selected tags) ───────────────────────
    if tags:
        filter_clauses.append({"terms": {"hashtags": tags}})

    # ── Content type filter ───────────────────────────────────────────────
    if content_type:
        filter_clauses.append({"term": {"content_type": content_type}})

    # ── Language filter ───────────────────────────────────────────────────
    if language:
        filter_clauses.append({"term": {"language": language}})

    # ── Compose bool query ────────────────────────────────────────────────
    bool_query: dict = {}
    if must_clauses:
        bool_query["must"] = must_clauses
    else:
        bool_query["must"] = [{"match_all": {}}]

    if filter_clauses:
        bool_query["filter"] = filter_clauses

    return {
        "from":  (page - 1) * size,
        "size":  size,
        "query": {"bool": bool_query},
        "sort":  (
            [{"_score": "desc"}]
            if (query and query.strip())
            else [{"created_at": "desc"}]
        ),
        "highlight": {
            "fields": {
                "content": {"number_of_fragments": 1, "fragment_size": 200},
                "title":   {},
            }
        },
    }


def _map_hit(hit: dict) -> dict:
    src = hit["_source"]
    highlight = hit.get("highlight", {})

    # Inject highlighted snippet if available
    if "content" in highlight:
        src["content_snippet"] = highlight["content"][0]

    return src


def search(
    query:        Optional[str] = None,
    tags:         list[str]     = [],
    content_type: Optional[str] = None,
    language:     Optional[str] = None,
    page:         int           = 1,
    size:         int           = 20,
) -> dict:
    """
    Execute search against Elasticsearch and return structured result.
    Falls back gracefully if ES is unavailable.
    """
    es    = get_es()
    index = settings.elasticsearch_index

    body = build_es_query(query, tags, content_type, language, page, size)

    try:
        response = es.search(index=index, body=body)
    except Exception as exc:
        logger.error(f"Elasticsearch search failed: {exc}")
        raise RuntimeError(f"Search unavailable: {exc}") from exc

    hits  = response["hits"]["hits"]
    total = response["hits"]["total"]["value"]

    return {
        "results": [_map_hit(h) for h in hits],
        "total":   total,
        "page":    page,
        "size":    size,
    }
