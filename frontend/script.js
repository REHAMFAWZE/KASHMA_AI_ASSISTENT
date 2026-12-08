// ==========================================
 // KASHMA AI ASSISTANT
 // MAIN JAVASCRIPT
 // ==========================================


 // ==========================================
 // 1. CONFIGURATION
 // ==========================================

//const API_URL = "http://127.0.0.1:8000";
const API_URL = "https://kashmaaiassistent-production.up.railway.app";

let currentConversationId = null;
let allConversations = [];
let currentView = "history";


 // ==========================================
 // 2. ELEMENTS
 // ==========================================

const themeButton = document.getElementById("theme-btn");
const searchButton = document.getElementById("search-btn");
const fullscreenButton = document.getElementById("fullscreen-btn");

const appContainer = document.getElementById("app-container");
const sidebar = document.getElementById("sidebar");
const chatHeader = document.getElementById("chat-header");

const sidebarToggleButton = document.getElementById("sidebar-toggle-btn");
const headerToggleButton = document.getElementById("header-toggle-btn");

const sidebarResizer = document.getElementById("sidebar-resizer");

const chatMessages = document.getElementById("chat-messages");
const chatForm = document.getElementById("chat-form");
const messageInput = document.getElementById("message-input");
const sendButton = document.getElementById("send-btn");
const newChatButton = document.getElementById("new-chat-btn");

const conversationsList = document.getElementById("conversations-list");

const historyButton = document.getElementById("history-btn");
const favoritesButton = document.getElementById("favorites-btn");


 // ==========================================
 // 3. THEME
 // ==========================================

function applyTheme(theme) {

    const isDark = theme === "dark-neon";

    document.body.classList.toggle("dark-neon", isDark);

    if (themeButton) {

        themeButton.textContent = isDark ? "☾" : "☼";

        themeButton.title = isDark
            ? "Switch to Light Mode"
            : "Switch to Dark Neon";

    }

    localStorage.setItem("kashma-theme", theme);

}

applyTheme(localStorage.getItem("kashma-theme") || "light");


if (themeButton) {

    themeButton.addEventListener("click", () => {

        const isDark = document.body.classList.contains("dark-neon");

        applyTheme(isDark ? "light" : "dark-neon");

    });

}


 // ==========================================
 // 4. SIDEBAR
 // ==========================================

const MOBILE_QUERY = "(max-width: 700px)";

function applySidebarState(isCollapsed) {

    appContainer.classList.toggle("sidebar-collapsed", isCollapsed);

    if (sidebarToggleButton) {

        sidebarToggleButton.textContent = "☰";

        sidebarToggleButton.title = isCollapsed
            ? "Show Sidebar"
            : "Hide Sidebar";

        sidebarToggleButton.setAttribute(
            "aria-expanded",
            String(!isCollapsed)
        );

    }

    localStorage.setItem(
        "kashma-sidebar-collapsed",
        String(isCollapsed)
    );

}


const savedSidebarState =
    localStorage.getItem("kashma-sidebar-collapsed") === "true";

applySidebarState(savedSidebarState);


// Mobile: sidebar starts hidden, and follows screen-size changes

const mobileMediaQuery = window.matchMedia(MOBILE_QUERY);

function syncSidebarWithScreen() {

    appContainer.classList.toggle(
        "mobile-sidebar-hidden",
        mobileMediaQuery.matches
    );

}

syncSidebarWithScreen();

mobileMediaQuery.addEventListener("change", syncSidebarWithScreen);

// Tap the dimmed chat area to close the drawer

const chatContainerElement = document.getElementById("chat-container");

if (chatContainerElement) {

    chatContainerElement.addEventListener("click", (event) => {

        if (
            mobileMediaQuery.matches &&
            !appContainer.classList.contains("mobile-sidebar-hidden") &&
            !event.target.closest("#sidebar-toggle-btn")
        ) {

            appContainer.classList.add("mobile-sidebar-hidden");

        }

    }, true);

}


// Mobile sidebar behavior

function closeSidebarOnMobile() {

    if (window.matchMedia(MOBILE_QUERY).matches) {

        appContainer.classList.add("mobile-sidebar-hidden");

    }

}


if (sidebarToggleButton) {

    sidebarToggleButton.addEventListener("click", () => {

        if (window.matchMedia(MOBILE_QUERY).matches) {

            appContainer.classList.toggle("mobile-sidebar-hidden");

            return;

        }

        const isCollapsed =
            appContainer.classList.contains("sidebar-collapsed");

        applySidebarState(!isCollapsed);

    });

}


 // ==========================================
 // 5. RESIZABLE SIDEBAR
 // ==========================================

const MIN_SIDEBAR_WIDTH = 180;
const MAX_SIDEBAR_WIDTH = 360;
const MIN_CHAT_WIDTH = 250;

let isResizingSidebar = false;

const savedSidebarWidth =
    Number(localStorage.getItem("kashma-sidebar-width"));

if (savedSidebarWidth > 0) {

    document.documentElement.style.setProperty(
        "--sidebar-width",
        `${savedSidebarWidth}px`
    );

}


if (sidebarResizer && sidebar && appContainer) {

    sidebarResizer.addEventListener("pointerdown", (event) => {

        if (
            appContainer.classList.contains("sidebar-collapsed") ||
            window.matchMedia(MOBILE_QUERY).matches
        ) {
            return;
        }

        isResizingSidebar = true;

        sidebarResizer.classList.add("dragging");

        sidebarResizer.setPointerCapture(event.pointerId);

        document.body.style.cursor = "col-resize";
        document.body.style.userSelect = "none";

        event.preventDefault();

    });


    sidebarResizer.addEventListener("pointermove", (event) => {

        if (!isResizingSidebar) return;

        const appRect = appContainer.getBoundingClientRect();

        const availableWidth =
            appRect.width - MIN_CHAT_WIDTH - sidebarResizer.offsetWidth;

        const maxWidth = Math.min(
            MAX_SIDEBAR_WIDTH,
            availableWidth
        );

        const minWidth = Math.min(
            MIN_SIDEBAR_WIDTH,
            maxWidth
        );

        const newWidth = Math.max(
            minWidth,
            Math.min(event.clientX - appRect.left, maxWidth)
        );

        document.documentElement.style.setProperty(
            "--sidebar-width",
            `${newWidth}px`
        );

        localStorage.setItem(
            "kashma-sidebar-width",
            String(newWidth)
        );

    });


    function stopSidebarResize() {

        if (!isResizingSidebar) return;

        isResizingSidebar = false;

        sidebarResizer.classList.remove("dragging");

        document.body.style.cursor = "";
        document.body.style.userSelect = "";

    }


    sidebarResizer.addEventListener("pointerup", stopSidebarResize);

    sidebarResizer.addEventListener("pointercancel", stopSidebarResize);

    sidebarResizer.addEventListener(
        "lostpointercapture",
        stopSidebarResize
    );

}


 // ==========================================
 // 6. HEADER TOGGLE
 // ==========================================

function applyHeaderState(isHidden) {

    appContainer.classList.toggle("header-hidden", isHidden);

    if (headerToggleButton) {

        headerToggleButton.textContent = isHidden ? "⌄" : "⌃";

        headerToggleButton.title = isHidden
            ? "Show Header"
            : "Hide Header";

        headerToggleButton.setAttribute(
            "aria-expanded",
            String(!isHidden)
        );

    }

    localStorage.setItem(
        "kashma-header-hidden",
        String(isHidden)
    );

}


const savedHeaderState =
    localStorage.getItem("kashma-header-hidden") === "true";

applyHeaderState(savedHeaderState);


if (headerToggleButton) {

    headerToggleButton.addEventListener("click", () => {

        const isHidden =
            appContainer.classList.contains("header-hidden");

        applyHeaderState(!isHidden);

    });

}


 // ==========================================
 // 7. SEARCH CONVERSATIONS
 // ==========================================

if (searchButton) {

    searchButton.addEventListener("click", () => {

        const keyword = prompt("Search conversations by name:");

        if (keyword === null) return;

        const searchTerm = keyword.trim().toLowerCase();

        const filtered = getVisibleConversations();

        if (!searchTerm) {

            renderConversations(filtered);

            return;

        }

        const results = filtered.filter(conversation =>
            (conversation.title || "")
                .toLowerCase()
                .includes(searchTerm)
        );

        renderConversations(results);

    });

}


 // ==========================================
 // 8. FULLSCREEN
 // ==========================================

if (fullscreenButton) {

    fullscreenButton.addEventListener("click", async () => {

        try {

            if (!document.fullscreenElement) {

                await appContainer.requestFullscreen();

            } else {

                await document.exitFullscreen();

            }

        } catch (error) {

            console.error("Fullscreen error:", error);

        }

    });

}


document.addEventListener("fullscreenchange", () => {

    if (!fullscreenButton) return;

    fullscreenButton.textContent =
        document.fullscreenElement ? "✕" : "⛶";

    fullscreenButton.title =
        document.fullscreenElement ? "Exit Fullscreen" : "Fullscreen";

});


 // ==========================================
 // 9. AUTO SCROLL
 // ==========================================

function scrollToBottom(behavior = "smooth") {

    requestAnimationFrame(() => {

        chatMessages.scrollTo({

            top: chatMessages.scrollHeight,

            behavior: behavior

        });

    });

}


 // ==========================================
 // 10. COPY TEXT
 // ==========================================

async function copyText(text, button) {

    const isCodeButton =
        button.classList.contains("copy-code-btn") ||
        button.classList.contains("copy-message-btn");

    const originalContent = button.innerHTML;

    const checkIcon = `
        <svg viewBox="0 0 24 24"
             width="17"
             height="17"
             fill="none"
             stroke="currentColor"
             stroke-width="2.2"
             stroke-linecap="round"
             stroke-linejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7"/>
        </svg>
    `;

    try {

        if (navigator.clipboard && window.isSecureContext) {

            await navigator.clipboard.writeText(text);

        } else {

            const temporaryInput = document.createElement("textarea");

            temporaryInput.value = text;

            temporaryInput.style.position = "fixed";
            temporaryInput.style.opacity = "0";

            document.body.appendChild(temporaryInput);

            temporaryInput.select();

            const copied = document.execCommand("copy");

            temporaryInput.remove();

            if (!copied) {

                throw new Error("Copy command failed");

            }

        }

        if (isCodeButton) {

            button.innerHTML = checkIcon;

            button.classList.add("copied");

        } else {

            button.textContent = "Copied!";

            button.classList.add("copied");

        }

        setTimeout(() => {

            button.innerHTML = originalContent;

            button.classList.remove("copied");

        }, 1500);

    } catch (error) {

        console.error("Copy error:", error);

        if (isCodeButton) {

            button.title = "Copy failed";

        } else {

            button.textContent = "Copy failed";

        }

        setTimeout(() => {

            button.innerHTML = originalContent;

            button.classList.remove("copied");

        }, 1500);

    }

}


 // ==========================================
 // 11. MARKDOWN RENDERING
 // ==========================================

function renderMarkdown(content) {

    if (!window.marked || !window.DOMPurify) {

        const fallback = document.createElement("div");

        fallback.textContent = content;

        return fallback;

    }

    try {

        const rawHTML = window.marked.parse(content, {

            gfm: true,

            breaks: true

        });

        const safeHTML = window.DOMPurify.sanitize(rawHTML, {

            USE_PROFILES: {
                html: true
            }

        });

        const container = document.createElement("div");

        container.innerHTML = safeHTML;

        // Open external links in a new tab.

        container.querySelectorAll("a").forEach(link => {

            link.target = "_blank";

            link.rel = "noopener noreferrer";

        });

        return container;

    } catch (error) {

        console.error("Markdown rendering error:", error);

        const fallback = document.createElement("div");

        fallback.textContent = content;

        return fallback;

    }

}


 // ==========================================
 // 12. DISPLAY MESSAGES
 // ==========================================

function addMessage(role, content) {

    const welcomeMessage = document.getElementById("welcome-message");

    if (welcomeMessage) {

        welcomeMessage.remove();

    }

    const messageElement = document.createElement("div");

    messageElement.classList.add(
        "message",
        `${role}-message`
    );

    const contentElement = document.createElement("div");

    contentElement.classList.add("message-content");

    if (role === "assistant") {

        const markdownContent = renderMarkdown(content || "");

        contentElement.appendChild(markdownContent);

    } else {

        // User messages remain plain text.

        contentElement.textContent = content;

    }

    messageElement.appendChild(contentElement);


    // Assistant message actions

    if (role === "assistant") {

        // Add Copy Code buttons

        contentElement.querySelectorAll("pre").forEach(pre => {

            const codeButton = document.createElement("button");

            codeButton.type = "button";

            codeButton.classList.add("copy-code-btn");

            codeButton.title = "Copy code";

            codeButton.setAttribute("aria-label", "Copy code");

            // Copy icon: two overlapping pages

            codeButton.innerHTML = `
                <svg
                    viewBox="0 0 24 24"
                    width="17"
                    height="17"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <rect x="8" y="8" width="12" height="12" rx="2"/>
                    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>
                </svg>
            `;

            codeButton.addEventListener("click", async () => {

                const code = pre.querySelector("code");

                if (!code) return;

                await copyText(code.textContent, codeButton);

            });

            pre.appendChild(codeButton);

        });


        // Add Copy Message button (icon only, inside the message box)

        const copyMessageButton = document.createElement("button");

        copyMessageButton.type = "button";

        copyMessageButton.classList.add("copy-message-btn");

        copyMessageButton.title = "Copy message";

        copyMessageButton.setAttribute("aria-label", "Copy message");

        copyMessageButton.innerHTML = `
            <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
            >
                <rect x="8" y="8" width="12" height="12" rx="2"/>
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>
            </svg>
        `;

        copyMessageButton.addEventListener("click", async () => {

            await copyText(content, copyMessageButton);

        });

        const actionsRow = document.createElement("div");

        actionsRow.classList.add("message-actions");

        actionsRow.appendChild(copyMessageButton);

        contentElement.appendChild(actionsRow);

    }

    chatMessages.appendChild(messageElement);

    scrollToBottom();

    return messageElement;

}


 // ==========================================
 // 13. WELCOME MESSAGE
 // ==========================================

function renderWelcomeMessage() {

    chatMessages.replaceChildren();

    const welcome = document.createElement("div");

    welcome.classList.add("welcome-message");

    welcome.id = "welcome-message";

    const heading = document.createElement("h1");

    heading.textContent = "Welcome to KASHMA ♡";

    const paragraph = document.createElement("p");

    paragraph.textContent =
        "Your AI companion is always here to help you.";

    welcome.appendChild(heading);

    welcome.appendChild(paragraph);

    chatMessages.appendChild(welcome);

}


 // ==========================================
 // 14. CHAT HISTORY
 // ==========================================

function getVisibleConversations() {

    return allConversations.filter(conversation => {

        return currentView === "favorites"
            ? conversation.is_favorite
            : !conversation.is_favorite;

    });

}


async function loadConversations() {

    if (!conversationsList) return;

    try {

        const response = await fetch(
            `${API_URL}/chat/conversations`
        );

        if (!response.ok) {

            throw new Error("Failed to load conversations");

        }

        allConversations = await response.json();

        renderConversations();

    } catch (error) {

        console.error("Chat history error:", error);

        conversationsList.textContent =
            "Could not load conversations.";

    }

}


 // ==========================================
 // 15. RENDER CONVERSATIONS
 // ==========================================

function renderConversations(conversations = null) {

    if (!conversationsList) return;

    conversationsList.replaceChildren();

    const filteredConversations =
        conversations || getVisibleConversations();

    if (filteredConversations.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.classList.add("empty-history");

        emptyMessage.textContent =
            currentView === "favorites"
                ? "No favorite conversations yet."
                : "No conversations yet.";

        conversationsList.appendChild(emptyMessage);

        return;

    }


    filteredConversations.forEach(conversation => {

        // Conversation Row

        const row = document.createElement("div");

        row.classList.add("conversation-row");


        // Conversation Button

        const chatItem = document.createElement("button");

        chatItem.type = "button";

        chatItem.classList.add("conversation-item");

        if (conversation.id === currentConversationId) {

            chatItem.classList.add("active");

        }

        chatItem.textContent =
            conversation.title || "محادثة جديدة";

        chatItem.title =
            conversation.title || "محادثة جديدة";

        chatItem.addEventListener("click", () => {

            openConversation(conversation.id);

        });


        // Three Dots Button

        const menuButton = document.createElement("button");

        menuButton.type = "button";

        menuButton.classList.add("conversation-menu-btn");

        menuButton.textContent = "⋮";

        menuButton.title = "Conversation options";


        // Dropdown Menu

        const menu = document.createElement("div");

        menu.classList.add("conversation-menu");


        // Rename Button

        const renameButton = document.createElement("button");

        renameButton.type = "button";

        renameButton.textContent = "✎ Rename";

        renameButton.addEventListener("click", async (event) => {

            event.stopPropagation();

            const newTitle = prompt(
                "Enter new conversation name:",
                conversation.title
            );

            if (newTitle === null) return;

            const title = newTitle.trim();

            if (!title) {

                alert("Conversation name cannot be empty.");

                return;

            }

            try {

                const response = await fetch(
                    `${API_URL}/chat/${conversation.id}/title`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            title: title
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {

                    throw new Error(data.detail || "Rename failed");

                }

                await loadConversations();

            } catch (error) {

                console.error("Rename error:", error);

                alert("Could not rename conversation.");

            }

        });


        // Favorite Button

        const favoriteButton = document.createElement("button");

        favoriteButton.type = "button";

        favoriteButton.textContent = conversation.is_favorite
            ? "♡ Remove from Favorites"
            : "♥ Add to Favorites";

        favoriteButton.addEventListener("click", async (event) => {

            event.stopPropagation();

            try {

                const response = await fetch(
                    `${API_URL}/chat/${conversation.id}/favorite`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            is_favorite: !conversation.is_favorite
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {

                    throw new Error(
                        data.detail || "Favorite update failed"
                    );

                }

                await loadConversations();

            } catch (error) {

                console.error("Favorite error:", error);

                alert("Could not update favorite status.");

            }

        });


        // Delete Button

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.classList.add("delete-conversation-btn");

        deleteButton.textContent = "✕ Delete";

        deleteButton.addEventListener("click", async (event) => {

            event.stopPropagation();

            const confirmed = confirm(
                "Are you sure you want to delete this conversation?"
            );

            if (!confirmed) return;

            try {

                const response = await fetch(
                    `${API_URL}/chat/${conversation.id}`,
                    {
                        method: "DELETE"
                    }
                );

                const data = await response.json();

                if (!response.ok) {

                    throw new Error(data.detail || "Delete failed");

                }

                if (currentConversationId === conversation.id) {

                    currentConversationId = null;

                    renderWelcomeMessage();

                }

                await loadConversations();

            } catch (error) {

                console.error("Delete error:", error);

                alert("Could not delete conversation.");

            }

        });


        // Add Buttons to Menu

        menu.appendChild(renameButton);

        menu.appendChild(favoriteButton);

        menu.appendChild(deleteButton);


        // Toggle Menu

        menuButton.addEventListener("click", (event) => {

            event.stopPropagation();

            document.querySelectorAll(".conversation-menu").forEach(
                existingMenu => {

                    if (existingMenu !== menu) {

                        existingMenu.classList.remove("show");

                    }

                }
            );

            menu.classList.toggle("show");

        });


        menu.addEventListener("click", (event) => {

            event.stopPropagation();

        });


        // Build Row

        row.appendChild(chatItem);

        row.appendChild(menuButton);

        row.appendChild(menu);

        conversationsList.appendChild(row);

    });

}


 // ==========================================
 // 16. CLOSE DROPDOWN MENUS
 // ==========================================

document.addEventListener("click", () => {

    document.querySelectorAll(".conversation-menu").forEach(menu => {

        menu.classList.remove("show");

    });

});


 // ==========================================
 // 17. OPEN SPECIFIC CONVERSATION
 // ==========================================

async function openConversation(conversationId) {

    try {

        const response = await fetch(
            `${API_URL}/chat/${conversationId}`
        );

        if (!response.ok) {

            throw new Error("Failed to open conversation");

        }

        const conversation = await response.json();

        currentConversationId = conversation.id;

        chatMessages.replaceChildren();

        conversation.messages.forEach(message => {

            addMessage(message.role, message.content);

        });

        if (conversation.messages.length === 0) {

            renderWelcomeMessage();

        }

        renderConversations();

        // Close sidebar on mobile

        closeSidebarOnMobile();

        messageInput.value = "";

        messageInput.style.height = "auto";

        messageInput.focus();

        // Show latest message immediately

        scrollToBottom("auto");

    } catch (error) {

        console.error("Open conversation error:", error);

        alert("Could not open this conversation.");

    }

}


 // ==========================================
 // 18. TYPING INDICATOR
 // ==========================================

function showLoading() {

    const loadingElement = document.createElement("div");

    loadingElement.classList.add(
        "message",
        "assistant-message",
        "loading-message"
    );

    const content = document.createElement("div");

    content.classList.add(
        "message-content",
        "typing-indicator"
    );

    content.innerHTML = `
        <span></span>
        <span></span>
        <span></span>
    `;

    loadingElement.appendChild(content);

    chatMessages.appendChild(loadingElement);

    scrollToBottom();

    return loadingElement;

}


 // ==========================================
 // 19. SEND MESSAGE TO FASTAPI
 // ==========================================

async function sendMessage(message) {

    const userMessage = message.trim();

    if (!userMessage) return;

    // Display user message

    addMessage("user", userMessage);

    messageInput.value = "";

    messageInput.style.height = "auto";

    sendButton.disabled = true;

    messageInput.disabled = true;

    // Show typing indicator

    const loadingElement = showLoading();

    try {

        const response = await fetch(`${API_URL}/chat/`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                message: userMessage,

                conversation_id: currentConversationId

            })

        });


        // Read server response

        const responseText = await response.text();

        let data;

        try {

            data = responseText ? JSON.parse(responseText) : {};

        } catch {

            throw new Error(
                response.ok
                    ? "INVALID_SERVER_RESPONSE"
                    : `SERVER_ERROR_${response.status}`
            );

        }


        // Handle HTTP errors

        if (!response.ok) {

            const detail = data.detail;

            let errorMessage = "حدث خطأ أثناء معالجة طلبك.";

            if (typeof detail === "string") {

                errorMessage = detail;

            } else if (Array.isArray(detail)) {

                errorMessage = detail
                    .map(item => item.msg || JSON.stringify(item))
                    .join("، ");

            }

            throw new Error(
                `SERVER_ERROR: ${errorMessage}`
            );

        }


        // Validate response

        if (
            !data ||
            typeof data.reply !== "string" ||
            !data.conversation_id
        ) {

            throw new Error("INVALID_CHAT_RESPONSE");

        }


        // Save conversation ID

        currentConversationId = data.conversation_id;


        // Remove typing indicator

        loadingElement.remove();


        // Display assistant reply

        addMessage("assistant", data.reply);


        // Refresh conversation history

        await loadConversations();

    } catch (error) {

        console.error("Chat Error:", error);

        let userErrorMessage;

        if (error instanceof TypeError) {

            userErrorMessage =
                "مش قادرة أوصل لسيرفر KASHMA. تأكدي إن الـ Backend شغال وحاولي تاني.";

        } else if (error.message.startsWith("SERVER_ERROR:")) {

            userErrorMessage =
                `السيرفر واجه مشكلة: ${error.message.replace("SERVER_ERROR: ", "")}`;

        } else if (error.message.startsWith("SERVER_ERROR_")) {

            userErrorMessage =
                "السيرفر رجّع خطأ أثناء معالجة الرسالة. حاولي تاني.";

        } else if (error.message === "INVALID_SERVER_RESPONSE") {

            userErrorMessage =
                "السيرفر رجّع استجابة غير مفهومة. حاولي تاني.";

        } else if (error.message === "INVALID_CHAT_RESPONSE") {

            userErrorMessage =
                "وصلني رد غير مكتمل من السيرفر. حاولي إرسال الرسالة مرة تانية.";

        } else {

            userErrorMessage =
                "حصل خطأ غير متوقع. حاولي تاني.";

        }


        // Remove typing indicator

        loadingElement.remove();


        // Display friendly error

        addMessage("assistant", userErrorMessage);

    } finally {

        // Restore input controls

        sendButton.disabled = false;

        messageInput.disabled = false;

        messageInput.focus();

    }

}


 // ==========================================
 // 20. CHAT FORM
 // ==========================================

if (chatForm) {

    chatForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        await sendMessage(messageInput.value);

    });

}


 // ==========================================
 // 21. TEXTAREA AUTO RESIZE
 // ==========================================

if (messageInput) {

    messageInput.addEventListener("input", () => {

        messageInput.style.height = "auto";

        messageInput.style.height =
            `${Math.min(messageInput.scrollHeight, 140)}px`;

    });

}


 // ==========================================
 // 22. SUGGESTION BUTTONS
 // ==========================================

const suggestionButtons =
    document.querySelectorAll(".suggestion-btn");

suggestionButtons.forEach(button => {

    button.addEventListener("click", () => {

        const message = button.dataset.message;

        if (message) {

            messageInput.value = message;

            messageInput.focus();

        }

    });

});


 // ==========================================
 // 23. NEW CHAT
 // ==========================================

if (newChatButton) {

    newChatButton.addEventListener("click", () => {

        currentConversationId = null;

        renderWelcomeMessage();

        renderConversations();

        closeSidebarOnMobile();

        messageInput.value = "";

        messageInput.style.height = "auto";

        messageInput.focus();

    });

}


 // ==========================================
 // 24. HISTORY & FAVORITES
 // ==========================================

function switchConversationView(view) {

    currentView = view;

    const isFavorites = view === "favorites";

    const titleElement =
        document.getElementById("conversation-list-title");

    if (titleElement) {

        titleElement.textContent =
            isFavorites ? "Favorites" : "Old Chats";

    }

    if (historyButton) {

        historyButton.classList.toggle("active", !isFavorites);

    }

    if (favoritesButton) {

        favoritesButton.classList.toggle("active", isFavorites);

    }

    renderConversations();

}


if (historyButton) {

    historyButton.addEventListener("click", () => {

        switchConversationView("history");

    });

}


if (favoritesButton) {

    favoritesButton.addEventListener("click", () => {

        switchConversationView("favorites");

    });

}


 // ==========================================
 // 25. INITIALIZE CHAT HISTORY
 // ==========================================

loadConversations();