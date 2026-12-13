
import os
from pathlib import Path

import mysql.connector
from mysql.connector import Error
from dotenv import load_dotenv


PROJECT_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(PROJECT_ROOT / ".env")


# ------------------------------------------
# MySQL Connection
# ------------------------------------------

def get_db_connection():
    try:
        connection = mysql.connector.connect(
            host=os.getenv("DB_HOST", "localhost"),
            port=int(os.getenv("DB_PORT", "3306")),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASSWORD"),
            database=os.getenv(
                "DB_NAME",
                "intelligent_ai_assistant"
            )
        )

        if connection.is_connected():
            return connection

        return None

    except Error:
        raise


# ------------------------------------------
# Create New Conversation
# ------------------------------------------

def create_conversation(title="New Chat"):
    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    try:
        cursor = connection.cursor()

        query = """
            INSERT INTO conversations (title)
            VALUES (%s)
        """

        cursor.execute(query, (title,))
        connection.commit()

        return cursor.lastrowid

    finally:
        cursor.close()
        connection.close()


# ------------------------------------------
# Save User / Assistant Message
# ------------------------------------------

def save_message(conversation_id, role, content):
    if role not in ("user", "assistant"):
        raise ValueError("Invalid message role.")

    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    try:
        cursor = connection.cursor()

        query = """
            INSERT INTO messages (conversation_id, role, content)
            VALUES (%s, %s, %s)
        """

        cursor.execute(
            query,
            (conversation_id, role, content)
        )

        connection.commit()

        return cursor.lastrowid

    finally:
        cursor.close()
        connection.close()


# ------------------------------------------
# Get Messages From Conversation
# ------------------------------------------

def get_conversation_messages(conversation_id):
    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    try:
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT id, conversation_id, role, content, created_at
            FROM messages
            WHERE conversation_id = %s
            ORDER BY created_at ASC, id ASC
        """

        cursor.execute(query, (conversation_id,))

        return cursor.fetchall()

    finally:
        cursor.close()
        connection.close()

# ------------------------------------------
# Check Existing Conversation
# ------------------------------------------

def get_conversation(conversation_id):
    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    try:
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT id, title, created_at, updated_at
            FROM conversations
            WHERE id = %s
        """

        cursor.execute(query, (conversation_id,))

        return cursor.fetchone()

    finally:
        cursor.close()
        connection.close()

def get_all_conversations():
    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    try:
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT id, title, created_at, updated_at
            FROM conversations
            ORDER BY updated_at DESC, id DESC
        """

        cursor.execute(query)
        return cursor.fetchall()

    finally:
        cursor.close()
        connection.close()        

 # ==========================================
# DELETE CONVERSATION
# ==========================================

def delete_conversation(conversation_id):

    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    cursor = None

    try:
        cursor = connection.cursor()

        # Check whether conversation exists
        cursor.execute(
            "SELECT id FROM conversations WHERE id = %s",
            (conversation_id,)
        )

        conversation = cursor.fetchone()

        if conversation is None:
            return False

        # Delete all messages belonging to this conversation
        cursor.execute(
            "DELETE FROM messages WHERE conversation_id = %s",
            (conversation_id,)
        )

        # Delete the conversation
        cursor.execute(
            "DELETE FROM conversations WHERE id = %s",
            (conversation_id,)
        )

        connection.commit()

        return True

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor:
            cursor.close()

        connection.close()       


# ==========================================
# DOCUMENT DATABASE FUNCTIONS
# ==========================================

def save_document(
    original_filename,
    stored_filename,
    file_path,
    file_size,
    extracted_text
):
    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    cursor = None

    try:
        cursor = connection.cursor()

        query = """
            INSERT INTO documents (
                original_filename,
                stored_filename,
                file_path,
                file_size,
                extracted_text
            )
            VALUES (%s, %s, %s, %s, %s)
        """

        cursor.execute(
            query,
            (
                original_filename,
                stored_filename,
                file_path,
                file_size,
                extracted_text
            )
        )

        connection.commit()

        return cursor.lastrowid

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor:
            cursor.close()
        connection.close()


def get_all_documents():
    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                id,
                original_filename,
                stored_filename,
                file_path,
                file_size,
                uploaded_at
            FROM documents
            ORDER BY uploaded_at DESC
        """)

        return cursor.fetchall()

    finally:
        if cursor:
            cursor.close()
        connection.close()


def get_document(document_id):
    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT *
            FROM documents
            WHERE id = %s
            """,
            (document_id,)
        )

        return cursor.fetchone()

    finally:
        if cursor:
            cursor.close()
        connection.close()


def delete_document(document_id):
    connection = get_db_connection()

    if connection is None:
        raise RuntimeError("MySQL connection failed.")

    cursor = None

    try:
        cursor = connection.cursor()

        cursor.execute(
            "DELETE FROM documents WHERE id = %s",
            (document_id,)
        )

        connection.commit()

        return cursor.rowcount > 0

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor:
            cursor.close()
        connection.close()
