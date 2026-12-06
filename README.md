# KASHMA | AI Assistant

An AI-powered chatbot application built with **FastAPI, Python, JavaScript, HTML, CSS, and Groq API**.

KASHMA provides an interactive chat experience with conversation management, persistent storage, and Markdown-formatted AI responses.

## Overview

KASHMA is a full-stack AI chatbot designed to provide users with a clean and intuitive conversational interface.

The application connects a frontend interface to a Python backend, which handles conversations, database operations, and communication with the Groq API.

## Features

- AI-powered conversational responses.
- Create and manage multiple conversations.
- Persistent conversation history using SQLite.
- Rename and delete conversations.
- Add and remove favorite conversations.
- Search through conversation history.
- Light and Dark themes.
- Collapsible and resizable sidebar.
- Markdown rendering for AI responses.
- Syntax-formatted code blocks.
- Copy individual messages and code snippets.
- Responsive user interface.

## Technologies Used

### Backend
- Python
- FastAPI
- SQLAlchemy
- SQLite
- Groq API
- Python-dotenv

### Frontend
- HTML5
- CSS3
- JavaScript
- Marked.js
- DOMPurify

### AI Model
- Provider: Groq
- Model: `openai/gpt-oss-20b`

## Project Structure

```text
KASHMA/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   └── chat.py
│   │   ├── chatbot.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   └── models.py
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── assets/
│   │   └── alpha-tech-logo.png
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── .gitignore
├── Pipfile
├── Pipfile.lock
└── README.md
```

## Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd KASHMA
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

Activate it:

**Windows:**
```powershell
.venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r backend/requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` directory:

```env
GROQ_API_KEY=your_groq_api_key
MODEL_NAME=openai/gpt-oss-20b
```

Never commit your actual API key to GitHub.

### 5. Run the Backend

```bash
cd backend
uvicorn app.main:app --reload
```

The API will be available at:

`http://127.0.0.1:8000`

### 6. Access API Documentation

FastAPI Swagger UI:

`http://127.0.0.1:8000/docs`

### 7. Run the Frontend

Open `frontend/index.html` using VS Code Live Server.

## Database

KASHMA uses SQLite with SQLAlchemy ORM to manage and persist conversations and messages.

## API Documentation

The backend API documentation is available through FastAPI Swagger UI at `/docs`.

## Security

- API credentials are stored in environment variables.
- Sensitive configuration files are excluded from version control.
- User input and AI-generated Markdown are handled separately in the frontend.

## Project Status

**Version:** 1.0.0

**Status:** Initial development version completed; final testing and deployment preparation in progress.

---

Developed as an AI application project under **ALPHA TECH**.