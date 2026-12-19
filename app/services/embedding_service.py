from sentence_transformers import SentenceTransformer

MODEL_NAME = "all-MiniLM-L6-v2"

_model = None


def get_embedding_model():
    global _model

    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)

    return _model


def generate_embeddings(texts: list[str]):
    """
    Convert text chunks into numerical embeddings.
    """

    if not texts:
        return []

    model = get_embedding_model()

    embeddings = model.encode(
        texts,
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    return embeddings.tolist()


def generate_single_embedding(text: str):
    """
    Generate embedding for a single query.
    """

    if not text or not text.strip():
        raise ValueError("Text cannot be empty")

    return generate_embeddings([text])[0]
