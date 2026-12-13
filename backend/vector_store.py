
# ==========================================
# GEMINI EMBEDDINGS + CHROMADB VECTOR STORE
# ==========================================

import os
from pathlib import Path

import chromadb
from dotenv import load_dotenv
from google import genai
from google.genai import types


# Project configuration
PROJECT_ROOT = Path(__file__).resolve().parent.parent

load_dotenv(PROJECT_ROOT / ".env")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY is missing in .env")

# Gemini embedding model
EMBEDDING_MODEL = "gemini-embedding-001"

gemini_client = genai.Client(api_key=GEMINI_API_KEY)

# Persistent ChromaDB storage
CHROMA_DIR = PROJECT_ROOT / "data" / "chroma_db"
CHROMA_DIR.mkdir(parents=True, exist_ok=True)

chroma_client = chromadb.PersistentClient(
    path=str(CHROMA_DIR)
)

collection = chroma_client.get_or_create_collection(
    name="documents",
    metadata={"hnsw:space": "cosine"}
)


def generate_embeddings(
    texts: list[str],
    task_type: str = "RETRIEVAL_DOCUMENT"
) -> list[list[float]]:

    if not texts:
        return []

    result = gemini_client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=texts,
        config=types.EmbedContentConfig(
            task_type=task_type
        )
    )

    if not result.embeddings:
        raise RuntimeError("Gemini returned no embeddings.")

    embeddings = [
        embedding.values
        for embedding in result.embeddings
    ]

    if len(embeddings) != len(texts):
        raise RuntimeError(
            "Embedding count does not match text count."
        )

    return embeddings


def store_document_chunks(
    document_id: int,
    filename: str,
    chunks: list[str]
) -> int:

    if not chunks:
        return 0

    total_stored = 0
    batch_size = 50

    # Process chunks in batches
    for start in range(0, len(chunks), batch_size):

        batch = chunks[start:start + batch_size]

        embeddings = generate_embeddings(
            batch,
            task_type="RETRIEVAL_DOCUMENT"
        )

        ids = [
            f"doc_{document_id}_chunk_{start + index}"
            for index in range(len(batch))
        ]

        metadatas = [
            {
                "document_id": document_id,
                "filename": filename,
                "chunk_index": start + index
            }
            for index in range(len(batch))
        ]

        collection.upsert(
            ids=ids,
            documents=batch,
            embeddings=embeddings,
            metadatas=metadatas
        )

        total_stored += len(batch)

    return total_stored


# ==========================================
# SIMILARITY SEARCH / DOCUMENT RETRIEVAL
# ==========================================

def search_similar_chunks(
    question: str,
    n_results: int = 3,
    max_distance: float = 0.50
) -> list[dict]:

    if not question or not question.strip():
        return []

    total_chunks = collection.count()

    if total_chunks == 0:
        return []

    # Generate embedding for user's question
    query_embedding = generate_embeddings(
        [question],
        task_type="RETRIEVAL_QUERY"
    )[0]

    # Search relevant chunks in ChromaDB
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(n_results, total_chunks),
        include=[
            "documents",
            "metadatas",
            "distances"
        ]
    )

    retrieved_chunks = []

    documents = results["documents"][0]
    metadatas = results["metadatas"][0]
    distances = results["distances"][0]

    for document, metadata, distance in zip(
        documents,
        metadatas,
        distances
    ):

        # Ignore chunks with poor similarity
        if distance > max_distance:
            continue

        retrieved_chunks.append({
            "text": document,
            "metadata": metadata,
            "distance": distance
        })

    return retrieved_chunks


# ==========================================
# DELETE DOCUMENT VECTORS FROM CHROMADB
# ==========================================

def delete_document_vectors(document_id: int) -> int:

    # Find all chunks belonging to this document
    results = collection.get(
        where={
            "document_id": document_id
        },
        include=["metadatas"]
    )

    ids = results["ids"]

    if not ids:
        return 0

    # Delete all matching vectors
    collection.delete(
        ids=ids
    )

    return len(ids)