
// ========================================
// INTELLIGENT AI ASSISTANT
// Frontend - Complete JavaScript
// ========================================


// ========================================
// 1. DOM ELEMENTS
// ========================================

const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

const backendStatus = document.getElementById("backend-status");
const statusDot = document.querySelector(".status-dot");

const welcomeSection = document.querySelector(".welcome-section");
const chatView = document.getElementById("chat-view");
const chatMessages = document.getElementById("chat-messages");
const typingIndicator = document.getElementById("typing-indicator");

const messageInput = document.getElementById("message-input");
const chatForm = document.getElementById("chat-form");

const newChatButton = document.getElementById("new-chat-button");
const sendButton = chatForm?.querySelector(".send-button");

const promptCards = document.querySelectorAll("[data-prompt]");
const navItems = document.querySelectorAll(".nav-item");

const settingsButton = document.querySelector(".icon-button");

const conversationList = document.getElementById("conversation-list");
// Documents elements
const documentsView = document.getElementById("documents-view");
const documentUploadForm = document.getElementById("document-upload-form");
const documentFileInput = document.getElementById("document-file");
const documentUploadButton = document.getElementById("document-upload-button");
const uploadStatus = document.getElementById("upload-status");
const documentsList = document.getElementById("documents-list");
const refreshDocumentsButton = document.getElementById("refresh-documents-button");

// ========================================
// 2. APPLICATION STATE
// ========================================

let isSending = false;

let currentRequestController = null;

let chatRequestId = 0;

let currentConversationId = null;

let conversationsCache = [];


// ========================================
// 3. TOAST NOTIFICATION
// ========================================

function showToast(message) {

    let toast = document.getElementById("toast");

    if (!toast) {

        toast = document.createElement("div");

        toast.id = "toast";

        toast.className = "toast";

        document.body.appendChild(toast);
    }

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);
}


// ========================================
// 4. THEME HANDLING
// ========================================

function setTheme(theme) {

    document.documentElement.setAttribute(
        "data-theme",
        theme
    );

    if (themeIcon) {

        themeIcon.textContent =
            theme === "dark" ? "☀" : "☾";
    }

    if (themeToggle) {

        themeToggle.setAttribute(
            "aria-label",
            theme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
        );
    }

    localStorage.setItem("assistant-theme", theme);
}


const savedTheme =
    localStorage.getItem("assistant-theme") || "light";

setTheme(savedTheme);


themeToggle?.addEventListener("click", () => {

    const currentTheme =
        document.documentElement.getAttribute("data-theme") || "light";

    setTheme(
        currentTheme === "light" ? "dark" : "light"
    );
});


// ========================================
// 5. CHECK BACKEND CONNECTION
// ========================================

async function checkBackend() {

    try {

        const response = await fetch("/api/health");

        if (!response.ok) {

            throw new Error("Backend unavailable");
        }

        const data = await response.json();

        if (backendStatus) {

            backendStatus.textContent =
                data.gemini_configured
                    ? "Backend connected"
                    : "AI not configured";
        }

        statusDot?.classList.toggle(
            "online",
            Boolean(data.gemini_configured)
        );

    } catch (error) {

        if (backendStatus) {

            backendStatus.textContent = "Backend disconnected";
        }

        statusDot?.classList.remove("online");

        console.error("Backend connection error:", error);
    }
}


// ========================================
// 6. SHOW CHAT SCREEN
// ========================================

function openChatView() {

    if (welcomeSection) {

        welcomeSection.hidden = true;
    }

    if (chatView) {

        chatView.hidden = false;
    }
}


function openWelcomeScreen() {

    if (chatView) {

        chatView.hidden = true;
    }

    if (welcomeSection) {

        welcomeSection.hidden = false;
    }
}


// ========================================
// 7. ADD MESSAGE TO CHAT
// ========================================

function addMessage(text, sender) {

    if (!chatMessages) return;

    const messageRow = document.createElement("div");

    messageRow.className = `message-row ${sender}`;

    const bubble = document.createElement("div");

    bubble.className = "message-bubble";

    if (
        typeof marked !== "undefined" &&
        typeof DOMPurify !== "undefined"
    ) {

        const formattedHTML = marked.parse(String(text));

        bubble.innerHTML = DOMPurify.sanitize(formattedHTML);

    } else {

        bubble.textContent = String(text);

        console.warn(
            "Markdown libraries are not loaded. Showing plain text."
        );
    }

    messageRow.appendChild(bubble);

    chatMessages.appendChild(messageRow);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}


// ========================================
// 8. LOAD CONVERSATIONS FROM MYSQL
// ========================================

async function loadConversations() {

    if (!conversationList) return;

    try {

        const response = await fetch("/api/conversations");

        if (!response.ok) {

            throw new Error("Unable to load conversations.");
        }

        const data = await response.json();

        conversationsCache = Array.isArray(data.conversations)
            ? data.conversations
            : [];

        renderConversations();

    } catch (error) {

        console.error("Conversation loading error:", error);

        conversationList.textContent = "Unable to load chats.";
    }
}


// ========================================
// 9. DISPLAY CONVERSATIONS IN SIDEBAR
// ========================================


function renderConversations() {
    if (!conversationList) return;

    conversationList.innerHTML = "";

    if (conversationsCache.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "history-empty";
        emptyMessage.textContent = "No conversations yet.";
        conversationList.appendChild(emptyMessage);
        return;
    }

    conversationsCache.forEach((conversation) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "conversation-item";
        button.textContent = conversation.title || "New Chat";
        button.dataset.conversationId = conversation.id;

        button.classList.toggle(
            "active",
            Number(conversation.id) === Number(currentConversationId)
        );

        button.addEventListener("click", () => {
            loadConversation(conversation.id);
        });

        // Right-click to open delete menu
        button.addEventListener("contextmenu", (event) => {
            event.preventDefault();
            showConversationContextMenu(event, conversation.id);
        });

        conversationList.appendChild(button);
    });
}


// ========================================
// CONVERSATION RIGHT-CLICK MENU
// ========================================

function showConversationContextMenu(event, conversationId) {
    document.getElementById("conversation-context-menu")?.remove();

    const menu = document.createElement("div");

    menu.id = "conversation-context-menu";
    menu.className = "conversation-context-menu";

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.textContent = "🗑 Delete Chat";

    deleteButton.addEventListener("click", () => {
        menu.remove();
        deleteConversation(conversationId);
    });

    menu.appendChild(deleteButton);

    document.body.appendChild(menu);

    const menuWidth = 160;
    const menuHeight = 45;

    menu.style.left = Math.min(
        event.clientX,
        window.innerWidth - menuWidth - 8
    ) + "px";

    menu.style.top = Math.min(
        event.clientY,
        window.innerHeight - menuHeight - 8
    ) + "px";
}


// ========================================
// DELETE CONVERSATION
// ========================================

async function deleteConversation(conversationId) {
    const confirmed = window.confirm(
        "Are you sure you want to delete this chat? Its messages will also be deleted permanently."
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `/api/conversations/${conversationId}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to delete conversation."
            );
        }

        // Remove from local conversation list
        conversationsCache = conversationsCache.filter(
            (conversation) =>
                Number(conversation.id) !== Number(conversationId)
        );

        // If currently selected chat is deleted
        if (Number(currentConversationId) === Number(conversationId)) {
            currentConversationId = null;

            if (chatMessages) {
                chatMessages.innerHTML = "";
            }

            openWelcomeScreen();

            const breadcrumb = document.querySelector(
                ".breadcrumb strong"
            );

            if (breadcrumb) {
                breadcrumb.textContent = "New chat";
            }

            navItems.forEach((item) => {
                item.classList.toggle(
                    "active",
                    item.getAttribute("href") === "#home"
                );
            });
        }

        renderConversations();

        showToast("Chat deleted successfully!");

    } catch (error) {
        console.error("Delete conversation error:", error);
        showToast(error.message);
    }
}


// Close right-click menu when clicking elsewhere
document.addEventListener("click", (event) => {
    if (!event.target.closest("#conversation-context-menu")) {
        document.getElementById("conversation-context-menu")?.remove();
    }
});


// ========================================
// 10. LOAD SELECTED CONVERSATION
// ========================================

async function loadConversation(conversationId) {

    if (isSending) {

        showToast("Please wait for the current response.");

        return;
    }

    try {

        const response = await fetch(
            `/api/conversations/${conversationId}/messages`
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.detail || "Unable to load conversation."
            );
        }

        currentConversationId = Number(conversationId);

        if (chatMessages) {

            chatMessages.innerHTML = "";
        }

        openChatView();

        (data.messages || []).forEach((message) => {

            addMessage(message.content, message.role);
        });

        const selectedConversation = conversationsCache.find(
            (conversation) =>
                Number(conversation.id) === Number(conversationId)
        );

        const breadcrumb = document.querySelector(
            ".breadcrumb strong"
        );

        if (breadcrumb) {

            breadcrumb.textContent =
                selectedConversation?.title || "Chat history";
        }

        navItems.forEach((item) => {

            item.classList.toggle(
                "active",
                item.getAttribute("href") === "#history"
            );
        });

        renderConversations();

    } catch (error) {

        console.error("Conversation history error:", error);

        showToast(error.message);
    }
}


// ========================================
// 11. SEND MESSAGE TO GEMINI API
// ========================================

async function sendMessage(message) {

    const cleanMessage = message.trim();

    if (!cleanMessage || isSending) return;

    if (!messageInput || !chatMessages) {

        console.error("Chat elements are missing from index.html.");

        return;
    }

    openChatView();

    addMessage(cleanMessage, "user");

    messageInput.value = "";

    messageInput.style.height = "auto";

    isSending = true;

    if (sendButton) {

        sendButton.disabled = true;
    }

    messageInput.disabled = true;

    if (typingIndicator) {

        typingIndicator.hidden = false;
    }

    chatMessages.scrollTop = chatMessages.scrollHeight;

    const requestId = ++chatRequestId;

    currentRequestController = new AbortController();

    try {

        const response = await fetch("/api/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                message: cleanMessage,

                conversation_id: currentConversationId

            }),

            signal: currentRequestController.signal
        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.detail || "Unable to get an AI response."
            );
        }

        if (requestId !== chatRequestId) return;

        if (!data.reply) {

            throw new Error("The AI returned an empty response.");
        }

        currentConversationId = Number(data.conversation_id);

        
        addMessage(data.reply, "assistant");

        // Display PDF sources below the AI response.
        if (data.sources && data.sources.length > 0) {

            const sourceContainer = document.createElement("div");
            sourceContainer.className = "message-sources";

            const sourceTitle = document.createElement("strong");
            sourceTitle.textContent = "Sources";
            sourceContainer.appendChild(sourceTitle);

            const sourceList = document.createElement("ul");
                                    
                        const uniqueSources = [
                ...new Map(
                    data.sources.map(source => [
                        (source.filename || "Unknown PDF")
                            .trim()
                            .toLowerCase(),
                        source
                   ])
                ).values()
      ];

            uniqueSources.forEach((source) => {

                const listItem = document.createElement("li");

                const filename = document.createElement("span");
                filename.textContent = source.filename || "Unknown PDF";

                listItem.appendChild(filename);

                if (source.chunk_index !== null &&
                    source.chunk_index !== undefined) {

                    const chunk = document.createElement("small");
                    chunk.textContent = " (Chunk: " + source.chunk_index + ")";
                    listItem.appendChild(chunk);
                }

                sourceList.appendChild(listItem);
            });

            sourceContainer.appendChild(sourceList);

            chatMessages.appendChild(sourceContainer);

            chatMessages.scrollTop = chatMessages.scrollHeight;
        }


        // Refresh sidebar after successful response.
        await loadConversations();

    } catch (error) {

        if (error.name === "AbortError") {

            return;
        }

        if (requestId === chatRequestId) {

            console.error("Gemini API error:", error);

            addMessage(
                `Sorry, I couldn't get a response. ${error.message}`,
                "assistant"
            );

            showToast("Unable to get AI response.");

            // Refresh history even if Gemini fails.
            // Backend may already have saved the user message.
            await loadConversations();
        }

    } finally {

        if (requestId === chatRequestId) {

            if (typingIndicator) {

                typingIndicator.hidden = true;
            }

            isSending = false;

            currentRequestController = null;

            if (sendButton) {

                sendButton.disabled = false;
            }

            messageInput.disabled = false;

            messageInput.focus();
        }
    }
}


// ========================================
// 12. CHAT FORM SUBMIT
// ========================================

chatForm?.addEventListener("submit", (event) => {

    event.preventDefault();

    if (isSending || !messageInput) return;

    sendMessage(messageInput.value);
});


// ========================================
// 13. ENTER TO SEND
// SHIFT + ENTER FOR NEW LINE
// ========================================

messageInput?.addEventListener("keydown", (event) => {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        chatForm?.requestSubmit();
    }
});


// ========================================
// 14. AUTO RESIZE MESSAGE INPUT
// ========================================

messageInput?.addEventListener("input", () => {

    messageInput.style.height = "auto";

    messageInput.style.height =
        Math.min(messageInput.scrollHeight, 160) + "px";
});


// ========================================
// 15. SUGGESTION CARDS
// ========================================

promptCards.forEach((card) => {

    card.addEventListener("click", () => {

        if (isSending || !messageInput) return;

        messageInput.value = card.dataset.prompt || "";

        messageInput.focus();

        messageInput.dispatchEvent(
            new Event("input")
        );
    });
});


// ========================================
// 16. NEW CHAT
// ========================================

newChatButton?.addEventListener("click", () => {

    // Cancel pending request.
    chatRequestId++;

    if (currentRequestController) {

        currentRequestController.abort();

        currentRequestController = null;
    }

    isSending = false;

    // Reset current conversation only.
    // Do not delete old conversations.
    currentConversationId = null;

    // Remove old messages from screen.
    if (chatMessages) {

        chatMessages.innerHTML = "";
    }

    // Show welcome screen.
    openWelcomeScreen();

    if (typingIndicator) {

        typingIndicator.hidden = true;
    }

    if (messageInput) {

        messageInput.value = "";

        messageInput.style.height = "auto";

        messageInput.disabled = false;

        messageInput.focus();
    }

    if (sendButton) {

        sendButton.disabled = false;
    }

    // Clear selected conversation highlight.
    renderConversations();

    // Reset breadcrumb.
    const breadcrumb = document.querySelector(
        ".breadcrumb strong"
    );

    if (breadcrumb) {

        breadcrumb.textContent = "New chat";
    }

    // Activate Home navigation.
    navItems.forEach((item) => {

        item.classList.toggle(
            "active",
            item.getAttribute("href") === "#home"
        );
    });

    showToast("New chat started!");
});


// ========================================
// 17. NAVIGATION
// ========================================

navItems.forEach((item) => {

    item.addEventListener("click", async (event) => {

        event.preventDefault();

        const target = item.getAttribute("href");

        navItems.forEach((nav) => {

            nav.classList.remove("active");
        });

        item.classList.add("active");

        const breadcrumb = document.querySelector(
            ".breadcrumb strong"
        );

        if (target === "#home") {
            document.body.classList.remove("documents-mode");

            if (documentsView) documentsView.hidden = true;

            if (breadcrumb) {

                breadcrumb.textContent = "Home";
            }

            if (!currentConversationId) {

                openWelcomeScreen();
            }

        } else if (target === "#history") {
            document.body.classList.remove("documents-mode");
            
            if (documentsView) documentsView.hidden = true;

            if (breadcrumb) {

                breadcrumb.textContent = "Chat history";
            }

            await loadConversations();

            showToast("Select a conversation from Recent Chats.");

       } else if (target === "#documents") {
    if (breadcrumb) breadcrumb.textContent = "Documents";

    if (welcomeSection) welcomeSection.hidden = true;
    if (chatView) chatView.hidden = true;
    if (documentsView) documentsView.hidden = false;
    document.body.classList.add("documents-mode");
    await loadDocuments();

} else {
    showToast("Page not found.");
}
    });
});


// ========================================
// 18. SETTINGS
// ========================================

settingsButton?.addEventListener("click", () => {

    showToast("Settings will be available in a later phase.");
});


// ========================================
// 19. KEYBOARD SHORTCUT: CTRL + K
// ========================================

document.addEventListener("keydown", (event) => {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {

        event.preventDefault();

        newChatButton?.click();
    }
});


// ==========================================
// DOCUMENTS - LOAD AND DISPLAY
// ==========================================

function formatFileSize(bytes) {
    if (bytes < 1024) {
        return bytes + " B";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(2) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

async function loadDocuments() {
    if (!documentsList) return;

    documentsList.replaceChildren();

    const loadingMessage = document.createElement("p");
    loadingMessage.textContent = "Loading documents...";
    documentsList.appendChild(loadingMessage);

    try {
        const response = await fetch("/api/documents");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.detail || "Unable to load documents.");
        }

        documentsList.replaceChildren();

        if (!data.documents || data.documents.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "No documents uploaded yet.";
            documentsList.appendChild(emptyMessage);
            return;
        }

        data.documents.forEach((doc) => {
            const item = document.createElement("div");
            item.className = "document-item";

            const info = document.createElement("div");
            info.className = "document-info";

            const name = document.createElement("strong");
            name.textContent = doc.original_filename;

            const details = document.createElement("span");
            details.textContent =
                formatFileSize(doc.file_size) +
                " • Uploaded: " +
                new Date(doc.uploaded_at).toLocaleString();

            info.appendChild(name);
            info.appendChild(details);
            item.appendChild(info);

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "document-delete-button";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteDocument(doc.id);
           });

           item.appendChild(deleteButton);


           documentsList.appendChild(item);
        });

    } catch (error) {
        console.error("Documents loading error:", error);

        documentsList.replaceChildren();

        const errorMessage = document.createElement("p");
        errorMessage.textContent = "Unable to load documents. Please try again.";
        documentsList.appendChild(errorMessage);
    }
}


 // ==========================================
 // DOCUMENTS - PDF UPLOAD
 // ==========================================

if (documentUploadForm) {
    documentUploadForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const file = documentFileInput.files[0];

        if (!file) {
            uploadStatus.textContent = "Please select a PDF file.";
            return;
        }

        if (!file.name.toLowerCase().endsWith(".pdf")) {
            uploadStatus.textContent = "Only PDF files are allowed.";
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        try {
            documentUploadButton.disabled = true;
            documentUploadButton.textContent = "Uploading...";
            uploadStatus.textContent = "Uploading PDF. Please wait...";

            const response = await fetch("/api/documents/upload", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.detail || "PDF upload failed.");
            }

            uploadStatus.textContent =
                data.message || "PDF uploaded successfully.";

            documentUploadForm.reset();

            await loadDocuments();

            showToast("PDF uploaded successfully!");

        } catch (error) {
            console.error("PDF upload error:", error);
            uploadStatus.textContent = error.message;
            showToast("PDF upload failed.");

        } finally {
            documentUploadButton.disabled = false;
            documentUploadButton.textContent = "Upload Document";
        }
    });
}


// ==========================================
// DOCUMENTS - DELETE PDF
// ==========================================

async function deleteDocument(documentId) {
    const confirmed = confirm(
        "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `/api/documents/${documentId}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.detail || "Document deletion failed.");
        }

        showToast("Document deleted successfully!");

        await loadDocuments();

    } catch (error) {
        console.error("Document deletion error:", error);
        showToast(error.message || "Unable to delete document.");
    }
}


// ==========================================
// DOCUMENTS - REFRESH BUTTON
// ==========================================

if (refreshDocumentsButton) {
    refreshDocumentsButton.addEventListener("click", () => {
        loadDocuments();
    });
}



// ========================================
// 20. START APPLICATION
// ========================================

checkBackend();

loadConversations();
