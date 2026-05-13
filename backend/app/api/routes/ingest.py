# app/api/routes/ingest.py
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.ingestion_service import ingest_csv
from app.models.schemas import IngestResponse

router = APIRouter(prefix="/ingest", tags=["Ingestion"])


@router.post("/csv", response_model=IngestResponse)
async def upload_csv(
    file: UploadFile = File(..., description="CSV file matching book_content_template"),
    db:   Session    = Depends(get_db),
):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are accepted")

    contents = await file.read()

    try:
        result = ingest_csv(contents, db)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Ingestion failed: {exc}")

    return IngestResponse(
        message  = f"Ingestion complete for {file.filename}",
        inserted = result["inserted"],
        skipped  = result["skipped"],
        errors   = result["errors"],
    )
