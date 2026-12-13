
# ==========================================
# RAG TEXT CHUNKING
# ==========================================

def chunk_text(
    text: str,
    chunk_size: int = 1000,
    chunk_overlap: int = 150
) -> list[str]:

    if not text or not text.strip():
        return []

    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than zero.")

    if chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError(
            "chunk_overlap must be smaller than chunk_size."
        )

    # Clean unnecessary whitespace
    words = text.split()

    chunks = []
    current_words = []
    current_length = 0

    for word in words:

        additional_length = len(word) + (
            1 if current_words else 0
        )

        if (
            current_length + additional_length > chunk_size
            and current_words
        ):

            # Save current chunk
            chunks.append(" ".join(current_words))

            # Preserve overlapping words
            overlap_words = []
            overlap_length = 0

            for previous_word in reversed(current_words):

                required_length = len(previous_word) + (
                    1 if overlap_words else 0
                )

                if overlap_length + required_length > chunk_overlap:
                    break

                overlap_words.insert(0, previous_word)
                overlap_length += required_length

            current_words = overlap_words
            current_length = overlap_length

        if current_words:
            current_length += 1

        current_words.append(word)
        current_length += len(word)

    # Save remaining words
    if current_words:
        chunks.append(" ".join(current_words))

    return chunks
