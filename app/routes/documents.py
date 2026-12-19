import uuid
import shutil
from pathlib import Path
from typing import Annotated

from fastapi import (
    APIRouter,
    UploadFile as FastAPIUploadFile,
    File,
    Form,
    Depends,
    HTTPException
)

from pydantic import WithJsonSchema
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import Document

from app.services.pdf_service import extract_text_from_pdf
from app.services.chunking_service import chunk_pages
from app.services.embedding_service import generate_embeddings
from app.services.vector_service import store_chunks


UploadFile = Annotated[
    FastAPIUploadFile,
    WithJsonSchema({"type": "string", "format": "binary"})
]


router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"]
)

UPLOAD_DIR = Path("uploads")


# ----------------------------------
# UPLOAD MULTIPLE PDF DOCUMENTS
# ----------------------------------

@router.post("/upload")
async def upload_documents(
    files: Annotated[list[UploadFile], File(...)],
    case_id: str = Form(...),
    db: Session = Depends(get_db)
):

    if not case_id.strip():
        raise HTTPException(
            status_code=400,
            detail="Case ID is required"
        )

    if not files:
        raise HTTPException(
            status_code=400,
            detail="Upload at least one PDF"
        )

    uploaded_documents = []

    for file in files:

        document_id = f"DOC-{uuid.uuid4().hex[:8].upper()}"

        safe_filename = Path(
            file.filename or "document.pdf"
        ).name

        if not safe_filename.lower().endswith(".pdf"):

            uploaded_documents.append({
                "id": document_id,
                "name": safe_filename,
                "pages": 0,
                "status": "failed",
                "chunks_created": 0
            })

            await file.close()
            continue

        case_folder = UPLOAD_DIR / uuid.uuid4().hex
        case_folder.mkdir(parents=True, exist_ok=True)

        file_path = case_folder / safe_filename

        try:

            with file_path.open("wb") as buffer:
                shutil.copyfileobj(file.file, buffer)

            pages = extract_text_from_pdf(str(file_path))

            if not pages or not any(
                page["text"].strip() for page in pages
            ):
                raise ValueError(
                    "No extractable text found in PDF"
                )

            chunks = chunk_pages(pages)

            if not chunks:
                raise ValueError(
                    "No evidence chunks could be created"
                )

            embeddings = generate_embeddings([
                chunk["text"] for chunk in chunks
            ])

            chunks_created = store_chunks(
                document_id=document_id,
                chunks=chunks,
                embeddings=embeddings,
                case_id=case_id.strip(),
                document_name=safe_filename
            )

            document = Document(
                document_id=document_id,
                case_id=case_id.strip(),
                filename=safe_filename,
                file_path=str(file_path),
                pages=len(pages),
                chunks_created=chunks_created,
                status="processed"
            )

            db.add(document)
            db.commit()

            uploaded_documents.append({
                "id": document_id,
                "name": safe_filename,
                "pages": len(pages),
                "status": "processed",
                "chunks_created": chunks_created
            })

        except Exception as error:

            db.rollback()

            if file_path.exists():
                file_path.unlink()

            uploaded_documents.append({
                "id": document_id,
                "name": safe_filename,
                "pages": 0,
                "status": "failed",
                "chunks_created": 0
            })

            print(f"Document processing failed: {error}")

        finally:
            await file.close()

    return {
        "success": any(
            document["status"] == "processed"
            for document in uploaded_documents
        ),
        "message": "Document upload processing completed",
        "documents": uploaded_documents
    }


# ----------------------------------
# GET DOCUMENTS BY CASE ID
# ----------------------------------

@router.get("")
def get_documents(
    case_id: str,
    db: Session = Depends(get_db)
):

    documents = (
        db.query(Document)
        .filter(Document.case_id == case_id)
        .all()
    )

    return {
        "documents": [
            {
                "id": document.document_id,
                "name": document.filename,
                "pages": document.pages,
                "status": document.status,
                "uploaded_at": (
                    document.upload_date.isoformat()
                    if document.upload_date else None
                )
            }
            for document in documents
        ]
    }


# ----------------------------------
# GET SINGLE DOCUMENT
# ----------------------------------

@router.get("/{document_id}")
def get_document(
    document_id: str,
    case_id: str,
    db: Session = Depends(get_db)
):

    document = (
        db.query(Document)
        .filter(
            Document.document_id == document_id,
            Document.case_id == case_id
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return {
        "id": document.document_id,
        "name": document.filename,
        "pages": document.pages,
        "status": document.status,
        "uploaded_at": (
            document.upload_date.isoformat()
            if document.upload_date else None
        )
    }


@router.delete("/{document_id}")
def delete_document(
    document_id: str,
    case_id: str,
    db: Session = Depends(get_db)
):

    document = (
        db.query(Document)
        .filter(
            Document.document_id == document_id,
            Document.case_id == case_id
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    from app.services.vector_service import collection

    collection.delete(
        where={"document_id": document_id}
    )

    file_path = Path(document.file_path)

    if file_path.exists():
        file_path.unlink()

    db.delete(document)
    db.commit()

    return {
        "success": True,
        "message": "Document deleted successfully"
    }
