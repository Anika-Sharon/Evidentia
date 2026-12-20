
import json

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import Contradiction
from app.services.vector_service import get_case_chunks
from app.services.contradiction_service import detect_contradictions


router = APIRouter(
    prefix="/api/contradictions",
    tags=["Contradictions"]
)


class AnalyzeRequest(BaseModel):
    case_id: str


class StatusRequest(BaseModel):
    status: str


ALLOWED_STATUSES = {
    "requires_review",
    "reviewed",
    "resolved",
    "dismissed"
}


@router.post("/analyze")
def analyze_contradictions(
    request: AnalyzeRequest,
    db: Session = Depends(get_db)
):
    if not request.case_id.strip():
        raise HTTPException(
            status_code=400,
            detail="Case ID is required"
        )

    try:
        chunks = get_case_chunks(request.case_id)

        print(f"[DEBUG] Case: {request.case_id}, Retrieved chunks: {len(chunks)}")

        results = detect_contradictions(chunks)

        print(f"[DEBUG] Detected contradictions: {len(results)}")

        saved_contradictions = []

        for item in results:
            contradiction = Contradiction(
                contradiction_id=item["id"],
                case_id=request.case_id,
                topic=item["topic"],
                severity=item["severity"],
                claims=json.dumps(item["claims"]),
                explanation=item["explanation"],
                status=item["status"]
            )

            db.add(contradiction)

            saved_contradictions.append(item)

        db.commit()

        return {
            "contradictions": saved_contradictions
        }

    except Exception as error:
        db.rollback()
        print(f"Contradiction analysis failed: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to analyse contradictions"
        )


@router.get("")
def get_contradictions(
    case_id: str,
    db: Session = Depends(get_db)
):
    records = db.query(Contradiction).filter(
        Contradiction.case_id == case_id
    ).all()

    return {
        "contradictions": [
            {
                "id": item.contradiction_id,
                "topic": item.topic,
                "severity": item.severity,
                "claims": json.loads(item.claims),
                "explanation": item.explanation,
                "status": item.status
            }
            for item in records
        ]
    }


@router.patch("/{contradiction_id}")
def update_contradiction_status(
    contradiction_id: str,
    request: StatusRequest,
    db: Session = Depends(get_db)
):
    if request.status not in ALLOWED_STATUSES:
        raise HTTPException(
            status_code=400,
            detail="Invalid contradiction status"
        )

    contradiction = db.query(Contradiction).filter(
        Contradiction.contradiction_id == contradiction_id
    ).first()

    if not contradiction:
        raise HTTPException(
            status_code=404,
            detail="Contradiction not found"
        )

    contradiction.status = request.status
    db.commit()

    return {
        "success": True,
        "message": "Contradiction status updated successfully"
    }
