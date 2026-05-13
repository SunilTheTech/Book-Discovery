#!/usr/bin/env python3
# scripts/seed_from_csv.py
"""
Usage:
    python scripts/seed_from_csv.py path/to/book_content_template.csv
"""
import sys
import os

# Ensure project root is on the path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.db.database import SessionLocal
from app.db.elasticsearch import ensure_index
from app.services.ingestion_service import ingest_csv


def main():
    if len(sys.argv) < 2:
        print("Usage: python scripts/seed_from_csv.py <path_to_csv>")
        sys.exit(1)

    csv_path = sys.argv[1]
    if not os.path.exists(csv_path):
        print(f"File not found: {csv_path}")
        sys.exit(1)

    print(f"Ensuring Elasticsearch index...")
    ensure_index()

    print(f"Ingesting: {csv_path}")
    with open(csv_path, "rb") as f:
        db = SessionLocal()
        try:
            result = ingest_csv(f.read(), db)
            print(f"✅ Inserted : {result['inserted']}")
            print(f"⏭  Skipped  : {result['skipped']}")
            print(f"❌ Errors   : {result['errors']}")
        finally:
            db.close()


if __name__ == "__main__":
    main()
