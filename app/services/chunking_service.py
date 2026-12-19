def chunk_text(text: str, chunk_size: int = 500, overlap: int = 100):
    """
    Split text into smaller chunks with overlapping words.
    """

    if not text or not text.strip():
        return []

    if chunk_size <= 0:
        raise ValueError("chunk_size must be positive")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("overlap must be smaller than chunk_size")

    words = text.split()
    chunks = []

    start = 0

    while start < len(words):
        end = start + chunk_size

        chunk = " ".join(words[start:end])

        if chunk.strip():
            chunks.append(chunk)

        start += chunk_size - overlap

    return chunks


def chunk_pages(pages: list, chunk_size: int = 500, overlap: int = 100):
    """
    Split extracted PDF pages into chunks.
    Preserve page number for evidence citations.
    """

    all_chunks = []

    for page in pages:
        page_chunks = chunk_text(
            page["text"],
            chunk_size,
            overlap
        )

        for chunk_index, content in enumerate(page_chunks):
            all_chunks.append({
                "page_number": page["page_number"],
                "chunk_index": chunk_index,
                "text": content
            })

    return all_chunks
