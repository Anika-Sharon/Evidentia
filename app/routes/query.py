from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.rag_service import answer_question


router = APIRouter(tags=["Query"])


class QueryRequest(BaseModel):
    case_id: str
    question: str
    document_ids: Optional[list[str]] = None


@router.post("/api/query")
def query_documents(request: QueryRequest):

    try:
        result = answer_question(
            case_id=request.case_id,
            question=request.question,
            document_ids=request.document_ids
        )

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print(f"Query processing failed: {error}")

        raise HTTPException(
            status_code=500,
            detail="Unable to process the query"
        )

