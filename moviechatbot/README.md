# Movie Chatbot

A full-stack chatbot app that recommends movies and series by name or genre, built with FastAPI (backend) and React + Vite + Tailwind CSS + daisyUI (frontend).

## Features
- Ask for recommendations by movie name (e.g., "Iron Man")
- Get suggestions by genre (e.g., "Show action movies", "Suggest me comedy")
- Natural language support (e.g., "Recommend me movies like The Matrix", "I want to watch something like Friends")
- Chat history is saved in SQLite
- Modern, responsive UI with genre buttons

## Tech Stack
- **Backend:** FastAPI, SQLite, Python
- **Frontend:** React, Vite, Tailwind CSS, daisyUI

## Getting Started

### Backend
1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Start the FastAPI server:
   ```bash
   uvicorn backend.main:app --reload
   ```

### Frontend
1. Install Node.js dependencies:
   ```bash
   cd moviechat-frontend
   npm install
   ```
2. Start the frontend dev server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Usage
- Type a movie name or a genre in the chat box, or click a genre button.
- Try natural language queries like:
  - `Suggest me some movie like Iron Man`
  - `Show action movies`
  - `Any drama recommendations?`
  - `List comedy movies`

## Project Structure
```
moviechatbot/
├── backend/
│   ├── main.py
│   ├── database.py
│   └── data/
│       └── movies.json
├── db.sqlite3
├── requirements.txt
└── moviechat-frontend/
    ├── src/
    │   ├── App.jsx
    │   └── ...
    ├── index.html
    ├── tailwind.config.js
    ├── postcss.config.cjs
    └── ...
```

## License
MIT
