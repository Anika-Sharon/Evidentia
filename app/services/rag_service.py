from app.services.embedding_service import generate_single_embedding
from app.services.vector_service import search_chunks
from app.services.gemini_service import generate_response


def answer_question(
    case_id: str,
    question: str,
    document_ids: list = None,
    top_k: int = 5
):
    if not case_id or not case_id.strip():
        raise ValueError("Case ID is required")

    if not question or not question.strip():
        raise ValueError("Question cannot be empty")

    query_embedding = generate_single_embedding(question)

    results = search_chunks(
        query_embedding=query_embedding,
        top_k=top_k,
        case_id=case_id,
        document_ids=document_ids
    )

    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]

    if not documents:
        return {
            "answer": "Insufficient evidence found in the uploaded documents to answer this question.",
            "insufficient_evidence": True,
            "citations": []
        }

    evidence = []
    citations = []

    for content, metadata in zip(documents, metadatas):

        evidence.append(
            f"""
            Document: {metadata.get('document_name', 'Unknown')}
            Document ID: {metadata['document_id']}
            Page: {metadata['page_number']}
            Evidence: {content}
            """
        )

        citations.append({
            "document_id": metadata["document_id"],
            "document_name": metadata.get(
                "document_name", "Unknown"
            ),
            "page_number": metadata["page_number"],
            "chunk_id": metadata.get("chunk_id", ""),
            "excerpt": content
        })

    context = "\n\n".join(evidence)

    prompt = f"""
You are EVIDENTIA, an AI-powered document intelligence assistant.

Answer the user's question using ONLY the evidence provided below.

RULES:
1. Never use outside knowledge.
2. Never invent facts or evidence.
3. If the evidence does not contain enough information,
   clearly state that there is insufficient evidence.
4. Distinguish facts from assumptions.
5. Give clear and direct answers.
6. Do not invent document IDs, page numbers or citations.

CASE ID: {case_id}

EVIDENCE:
{context}

USER QUESTION:
{question}

ANSWER:
"""

    answer = generate_response(prompt)

    insufficient = any(
    phrase in answer.lower()
    for phrase in [
        "insufficient evidence",
        "insufficient information",
        "not enough evidence",
        "not provided in the documents",
        "cannot determine from the provided evidence",
        "does not contain enough information"
    ]
)
    return {
        "answer": answer,
        "insufficient_evidence": insufficient,
        "citations": [] if insufficient else citations
    }
