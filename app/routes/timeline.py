
import json
from datetime import datetime

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import TimelineSnapshot

from app.services.vector_service import get_case_chunks
from app.services.timeline_service import extract_timeline_events


router = APIRouter(prefix="/api/timeline", tags=["Timeline"])


def sort_events(events):
    def get_sort_date(event):
        date_text = event.get("date", "")

        formats = [
            "%d %B %Y",
            "%d %b %Y",
            "%Y-%m-%d",
            "%d-%m-%Y",
            "%m/%d/%Y"
        ]

        for date_format in formats:
            try:
                return datetime.strptime(date_text, date_format)
            except ValueError:
                continue

        return datetime.max

    return sorted(events, key=get_sort_date)


@router.get("")
def get_timeline(
    case_id: str,
    db: Session = Depends(get_db)
):
    if not case_id or not case_id.strip():
        raise HTTPException(
            status_code=400,
            detail="Case ID is required"
        )

    try:
        snapshot = db.query(TimelineSnapshot).filter(
            TimelineSnapshot.case_id == case_id
        ).first()

        # Return stored timeline if available
        if snapshot:
            return {
                "events": json.loads(snapshot.timeline_data)
            }

        # Generate timeline for the first request
        chunks = get_case_chunks(case_id)

        events = extract_timeline_events(chunks)

        events = sort_events(events)

        # Save timeline in SQLite
        snapshot = TimelineSnapshot(
            case_id=case_id,
            timeline_data=json.dumps(events)
        )

        db.add(snapshot)
        db.commit()

        return {"events": events}

    except Exception as error:
        db.rollback()
        print(f"Timeline generation failed: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate timeline"
        )
