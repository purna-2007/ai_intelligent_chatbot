# Intelligent AI Assistant
### An AI-Powered Conversational Assistant with RAG-Based Document Intelligence

## 1. Project Overview

The **Intelligent AI Assistant** is an AI-powered conversational application designed to provide intelligent responses to user queries, maintain conversation history, and answer questions based on uploaded PDF documents.

The application integrates Google's Gemini AI with Retrieval-Augmented Generation (RAG) to provide context-aware responses using information extracted from uploaded documents.

Users can interact with the assistant through a web-based interface, upload PDF files, ask questions about their documents, and manage their conversations and uploaded files.

The system also supports general knowledge questions, allowing users to interact with the assistant even when their questions are unrelated to uploaded documents.

## 2. Project Objectives

The main objectives of this project are:

- To develop an intelligent conversational AI application.
- To integrate Google Gemini for natural language understanding and response generation.
- To implement Retrieval-Augmented Generation (RAG) for document-based question answering.
- To extract and process information from PDF documents.
- To generate embeddings and store document vectors in a vector database.
- To retrieve relevant document information based on user queries.
- To maintain conversation history using a relational database.
- To provide a user-friendly interface for managing conversations and documents.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming language |
| FastAPI | Backend API development |
| Google Gemini API | AI response generation |
| Gemini Embedding Model | Text embedding generation |
| ChromaDB | Vector database and similarity search |
| MySQL | Conversation and document metadata storage |
| PyPDF | PDF text extraction |
| HTML5 | Frontend structure |
| CSS3 | Frontend styling |
| JavaScript | Frontend interactions and API communication |
| Uvicorn | ASGI application server |

## 4. Key Features

### 4.1 AI Chat Assistant
- Users can ask questions in natural language.
- Generates responses using Google Gemini.
- Supports general knowledge questions.
- Provides conversational interactions through a web interface.

### 4.2 Conversation Management
- Creates new conversations.
- Stores user and assistant messages.
- Retrieves previous conversation messages.
- Maintains conversation context.
- Supports conversation deletion.

### 4.3 PDF Document Upload
- Allows users to upload PDF documents.
- Validates uploaded file types.
- Extracts text from PDF files.
- Stores document information in MySQL.
- Supports multiple PDF documents.

### 4.4 Retrieval-Augmented Generation (RAG)

The application uses RAG to answer questions based on uploaded documents.

The RAG pipeline consists of:

1. PDF Upload
2. Text Extraction
3. Text Chunking
4. Embedding Generation
5. Vector Storage
6. Similarity Search
7. Context Retrieval
8. AI Response Generation

### 4.5 Document Management
- Displays uploaded PDF documents.
- Shows document information.
- Supports document deletion.
- Removes associated vector data when a document is deleted.
- Provides document refresh functionality.

### 4.6 Source Identification
- Displays the PDF filenames used during retrieval.
- Shows retrieved chunk indices.
- Helps users understand which uploaded documents contributed to an answer.

### 4.7 Error Handling
- Rejects unsupported file types.
- Handles PDF processing errors.
- Includes cleanup logic for embedding and vector storage failures.
- Provides meaningful error responses.

## 5. System Architecture

The application follows a frontend-backend architecture.

**Frontend Layer**
- HTML
- CSS
- JavaScript

**Backend Layer**
- Python
- FastAPI
- Google Gemini API

**Database Layer**
- MySQL
- ChromaDB

**Document Processing Layer**
- PyPDF
- Text Chunking
- Embedding Generation
- Similarity Search

## 6. RAG Workflow

The RAG implementation follows the workflow below:

### Step 1: Document Upload
The user uploads a PDF document through the frontend.

### Step 2: Text Extraction
PyPDF extracts readable text from the uploaded PDF.

### Step 3: Text Chunking
The extracted text is divided into smaller chunks.

Current chunking configuration:
- Chunk Size: 1000 words
- Chunk Overlap: 150 words

Overlapping chunks help preserve contextual information between consecutive text segments.

### Step 4: Embedding Generation
The application uses Google's Gemini embedding model (`gemini-embedding-001`) to convert document chunks into numerical vector representations.

### Step 5: Vector Storage
Generated embeddings and their associated document metadata are stored in a persistent ChromaDB collection.

### Step 6: User Query
When a user asks a question, the application generates an embedding for that query.

### Step 7: Similarity Search
ChromaDB searches for relevant document chunks using vector similarity.

### Step 8: Context Construction
The retrieved chunks are combined to construct the document context.

### Step 9: AI Response Generation
The retrieved context is passed to Google Gemini along with the user's question.

Gemini generates a response based on the retrieved document information and the application's instructions.

### Step 10: Source Display
The frontend displays the retrieved document filenames and chunk indices when sources are available.

## 7. Project Folder Structure

```text
intelligent-ai-assistant/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── rag.py
│   └── vector_store.py
│
├── frontend/
│   ├── index.html
│   │
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       └── app.js
│
├── data/
│   ├── documents/
│   └── chroma_db/
│
├── tests/
│
├── requirements.txt
├── README.md
├── .env.example
└── .env
```

**Folder descriptions:**

- `backend/` – Contains backend application logic and API endpoints.
- `main.py` – Main FastAPI application, chat processing, PDF upload and document management endpoints.
- `database.py` – MySQL database connection and database operations.
- `rag.py` – Text chunking and RAG-related processing.
- `vector_store.py` – Embedding generation, ChromaDB storage, retrieval and vector deletion.
- `frontend/` – Contains the user interface.
- `index.html` – Main frontend page.
- `css/style.css` – Application styling and responsive layout.
- `js/app.js` – Frontend interactions and backend API communication.
- `data/documents/` – Stores uploaded PDF files.
- `data/chroma_db/` – Persistent ChromaDB vector storage.
- `tests/` – Project testing files.
- `requirements.txt` – Python dependencies.
- `.env` – Environment configuration and secret credentials.

## 8. Database Design

The application uses MySQL for storing structured application data.

### Documents Table

The documents table stores uploaded document information.

| Field | Description |
|---|---|
| id | Unique document identifier |
| original_filename | Original uploaded PDF filename |
| stored_filename | Stored PDF filename |
| file_path | Physical file location |
| file_size | Document size |
| extracted_text | Extracted PDF content |
| uploaded_at | Upload timestamp |

### Conversation Data

MySQL also stores conversation information, including conversation records and user/assistant messages.

### ChromaDB Collection

ChromaDB stores document chunks as vector embeddings along with metadata such as:

- Document ID
- Filename
- Chunk index

## 9. API Endpoints

The FastAPI backend provides endpoints for chat and document management.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/chat` | Send a message and receive an AI response |
| GET | `/api/documents` | Retrieve uploaded document list |
| POST | `/api/documents/upload` | Upload and process a PDF |
| DELETE | `/api/documents/{document_id}` | Delete a document and its associated data |

Additional conversation and health-check endpoints are implemented in the backend.

## 10. Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

Install the following software:

1. Python 3.10 or a compatible supported Python version.
2. MySQL Server.
3. MySQL Workbench (optional, for database management).
4. Visual Studio Code.
5. Google Gemini API key.

### Step 1: Open the Project

Open the project folder in Visual Studio Code.

```bash
cd intelligent-ai-assistant
```

### Step 2: Create a Virtual Environment

```bash
python -m venv .venv
```

### Step 3: Activate the Virtual Environment

For Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

For Windows Command Prompt:

```cmd
.venv\Scripts\activate
```

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 5: Configure Environment Variables

Create a `.env` file in the project root directory.

Use `.env.example` as the configuration reference.

Configure the required values, including:

- Google Gemini API key.
- MySQL host.
- MySQL username.
- MySQL password.
- MySQL database name.

**Important:** Use the exact environment variable names expected by the project's backend code. Never share the `.env` file or expose API keys publicly.

### Step 6: Configure MySQL

1. Start the MySQL server.
2. Create the database configured in the `.env` file.
3. Ensure the configured MySQL user has the required database permissions.
4. Ensure the application database tables are initialized according to the backend database setup.

### Step 7: Start the Backend Server

Run the following command from the project root directory:

```bash
uvicorn backend.main:app --reload --reload-dir backend
```

The backend server will be available at:

```text
http://127.0.0.1:8000
```

### Step 8: Open the Application

Open the following URL in your browser:

```text
http://127.0.0.1:8000
```

If the frontend is served through FastAPI static files, the application interface will load at this address.

### Step 9: Access API Documentation

FastAPI automatically provides interactive API documentation.

Open:

```text
http://127.0.0.1:8000/docs
```

You can inspect and test the available API endpoints using Swagger UI.

## 11. How to Use the Application

### Chat Assistant
1. Open the application in your browser.
2. Start a new conversation.
3. Enter a question in the chat input.
4. Submit the question.
5. Read the AI-generated response.

### Upload PDF Documents
1. Navigate to the Documents section.
2. Select a PDF file.
3. Click Upload Document.
4. Wait for the processing to complete.
5. The document will appear in the uploaded documents list.

### Ask Questions About Uploaded Documents
1. Upload one or more PDF documents.
2. Start a new conversation.
3. Ask a question related to the uploaded documents.
4. The application retrieves relevant document chunks.
5. Gemini generates an answer using the retrieved context.
6. Review the displayed source filenames and chunk indices.

### Delete Documents
1. Open the Documents section.
2. Find the document you want to remove.
3. Click Delete.
4. Confirm the deletion.

The application removes the associated document record, physical PDF file and vector entries through its document deletion workflow.

## 12. Testing and Validation

The following application features have been tested during development:

- AI chat response generation.
- Conversation memory.
- PDF upload and text extraction.
- Document chunking.
- Embedding generation.
- ChromaDB vector storage and retrieval.
- Retrieval from multiple PDF documents.
- Document-based question answering.
- Source filename and chunk display.
- Document deletion.
- General knowledge question answering.
- Invalid file upload rejection.

Further validation should include empty or scanned PDFs, embedding API failures, and complete rollback verification.

## 13. Security and Best Practices

- Store API keys and database credentials in `.env`.
- Never commit `.env` or secret credentials to a public repository.
- Use `.env.example` for sharing configuration requirements.
- Validate uploaded files before processing.
- Apply appropriate file size restrictions.
- Handle database and API errors safely.
- Do not expose sensitive information in application logs.
- Back up important database and document data.

## 14. Future Enhancements

Possible future improvements include:

- User authentication and authorization.
- Support for additional document formats.
- Improved retrieval ranking and filtering.
- Document preview functionality.
- Streaming AI responses.
- Advanced document search.
- Automated testing.
- Deployment to a cloud server.

## 15. Conclusion

The Intelligent AI Assistant combines conversational artificial intelligence with document-based information retrieval.

By integrating FastAPI, Google Gemini, MySQL, ChromaDB and Retrieval-Augmented Generation, the application provides an interactive platform for general question answering, PDF document processing, contextual retrieval and conversation management.

The project demonstrates the practical integration of modern AI technologies with backend development, database management, vector search and frontend development.

---

**Project Name:** Intelligent AI Assistant

**Architecture:** Frontend + Backend + Database + RAG Pipeline

**Primary AI Model:** Google Gemini

**Vector Database:** ChromaDB

**Relational Database:** MySQL