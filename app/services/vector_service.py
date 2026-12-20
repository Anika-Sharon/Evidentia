import chromadb
from pathlib import Path

DB_PATH = Path("chroma_db")

client = chromadb.PersistentClient(path=str(DB_PATH))

collection = client.get_or_create_collection(
    name="evidentia_documents_gemini_768",
    metadata={"hnsw:space": "cosine"}
)


def store_chunks(
    document_id: str,
    chunks: list,
    embeddings: list,
    case_id: str = "",
    document_name: str = ""
):
    if len(chunks) != len(embeddings):
        raise ValueError("Chunks and embeddings count must match")

    if not chunks:
        return 0

    ids = []
    documents = []
    metadatas = []

    for index, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
        chunk_id = f"{document_id}_CH{index + 1:03d}"

        ids.append(chunk_id)
        documents.append(chunk["text"])

        metadatas.append({
            "chunk_id": chunk_id,
            "document_id": document_id,
            "document_name": document_name,
            "case_id": case_id,
            "page_number": chunk["page_number"],
            "chunk_index": chunk["chunk_index"]
        })

    collection.upsert(
        ids=ids,
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas
    )

    return len(ids)


def search_chunks(
    query_embedding: list,
    top_k: int = 5,
    case_id: str = None,
    document_ids: list = None
):
    if not query_embedding:
        return {
            "documents": [[]],
            "metadatas": [[]],
            "distances": [[]]
        }

    if top_k <= 0:
        raise ValueError("top_k must be positive")

    total_chunks = collection.count()

    if total_chunks == 0:
        return {
            "documents": [[]],
            "metadatas": [[]],
            "distances": [[]]
        }

    filters = []

    if case_id:
        filters.append({"case_id": case_id})

    if document_ids:
        filters.append({"document_id": {"$in": document_ids}})

    where_filter = None

    if len(filters) == 1:
        where_filter = filters[0]
    elif len(filters) > 1:
        where_filter = {"$and": filters}

    query_args = {
        "query_embeddings": [query_embedding],
        "n_results": top_k,
        "include": ["documents", "metadatas", "distances"]
    }

    if where_filter:
        query_args["where"] = where_filter

    try:
        return collection.query(**query_args)
    except Exception:
        return {
            "documents": [[]],
            "metadatas": [[]],
            "distances": [[]]
        }
def get_case_chunks(case_id: str):
    if not case_id or not case_id.strip():
        raise ValueError("Case ID is required")

    results = collection.get(
        where={"case_id": case_id},
        include=["documents", "metadatas"]
    )

    evidence = []

    for document, metadata in zip(
        results.get("documents", []),
        results.get("metadatas", [])
    ):
        evidence.append({
            "document_id": metadata["document_id"],
            "document_name": metadata.get("document_name", "Unknown"),
            "page_number": metadata["page_number"],
            "chunk_id": metadata.get("chunk_id", ""),
            "text": document
        })

    return evidence
