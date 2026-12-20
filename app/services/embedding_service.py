
from app.services.gemini_service import get_gemini_client

MODEL_NAME = "gemini-embedding-001"
OUTPUT_DIMENSION = 768


def generate_embeddings(texts: list[str]):
    """
    Generate document embeddings using Gemini.
    """

    if not texts:
        return []

    client = get_gemini_client()

    response = client.models.embed_content(
        model=MODEL_NAME,
        contents=texts,
        config={
            "task_type": "RETRIEVAL_DOCUMENT",
            "output_dimensionality": OUTPUT_DIMENSION
        }
    )

    return [
        embedding.values
        for embedding in response.embeddings
    ]


def generate_single_embedding(text: str):
    """
    Generate query embedding using Gemini.
    """

    if not text or not text.strip():
        raise ValueError("Text cannot be empty")

    client = get_gemini_client()

    response = client.models.embed_content(
        model=MODEL_NAME,
        contents=text,
        config={
            "task_type": "RETRIEVAL_QUERY",
            "output_dimensionality": OUTPUT_DIMENSION
        }
    )

    return response.embeddings[0].values

