from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json
import os
import sqlite3
from .database import init_db
import hashlib
# ----------------- PASSWORD UTILS -----------------
def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed

# ----------------- DB INIT -----------------
init_db()

# ----------------- LOAD DATASET -----------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
with open(os.path.join(BASE_DIR, "data", "movies.json"), "r") as f:
    movies = json.load(f)

# ----------------- FASTAPI APP -----------------
app = FastAPI()

# Allow frontend (later use React/JS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------- DB HELPERS -----------------
def save_chat(user_message, bot_reply, user_id=1):
    conn = sqlite3.connect("db.sqlite3")
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO chats (user_id, user_message, bot_reply) VALUES (?, ?, ?)",
        (user_id, user_message, bot_reply),
    )
    conn.commit()
    conn.close()

def get_history(user_id=1):
    conn = sqlite3.connect("db.sqlite3")
    cursor = conn.cursor()
    cursor.execute("SELECT bot_reply FROM chats WHERE user_id=?", (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return [r[0] for r in rows]

# ----------------- RECOMMENDATION LOGIC -----------------
def recommend_by_movie(movie_name: str):
    for movie in movies:
        if movie_name.lower() in movie["title"].lower():
            return f"If you liked {movie['title']}, you may also enjoy: {', '.join(movie['similar'])}"
    return "❌ Sorry, I don’t know that movie yet."

def recommend_by_genre(genre: str):
    results = [m["title"] for m in movies if genre.lower() in [g.lower() for g in m["genres"]]]
    return f"🎬 Some {genre} titles: {', '.join(results[:5])}" if results else "❌ No matches found."

# ----------------- REQUEST MODEL -----------------
# ----------------- REQUEST MODELS -----------------

class ChatRequest(BaseModel):
    message: str
    user_id: int = 1

class RegisterRequest(BaseModel):
    username: str
    password: str

class LoginRequest(BaseModel):
    username: str
    password: str
# ----------------- AUTH ROUTES -----------------
@app.post("/register")
def register(req: RegisterRequest):
    conn = sqlite3.connect("db.sqlite3")
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            (req.username, hash_password(req.password)),
        )
        conn.commit()
        user_id = cursor.lastrowid
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=400, detail="Username already exists.")
    conn.close()
    return {"user_id": user_id, "username": req.username}

@app.post("/login")
def login(req: LoginRequest):
    conn = sqlite3.connect("db.sqlite3")
    cursor = conn.cursor()
    cursor.execute("SELECT id, password FROM users WHERE username=?", (req.username,))
    row = cursor.fetchone()
    conn.close()
    if not row or not verify_password(req.password, row[1]):
        raise HTTPException(status_code=401, detail="Invalid username or password.")
    return {"user_id": row[0], "username": req.username}

# ----------------- ROUTES -----------------
@app.get("/")
def root():
    return {"message": "Movie Chatbot API is running 🚀"}

@app.post("/chat")
async def chat(req: ChatRequest):
    user_input = req.message.lower()
    user_id = req.user_id if hasattr(req, 'user_id') else 1

    # Case 1: Show history (more flexible phrasing)
    if (
        "show me all" in user_input
        or "all suggestion" in user_input
        or "all my previous suggestions" in user_input
        or "give me all suggestion" in user_input
        or "all my suggestions" in user_input
    ):
        history = get_history(user_id)
        if history:
            reply = "Your past recommendations: " + ", ".join(history)
        else:
            reply = "You have no previous suggestions yet."

    # Case 2: Movie-like patterns
    elif (
        "like" in user_input and (
            "suggest" in user_input or "recommend" in user_input or "want to watch" in user_input or "something like" in user_input
        )
    ):
        parts = user_input.split("like")
        movie_name = parts[-1].strip()
        reply = recommend_by_movie(movie_name)

    # Case 3: Genre patterns
    elif (
        any(word in user_input for word in ["show", "list", "any"]) and any(genre_word in user_input for genre_word in ["action", "comedy", "drama", "horror", "thriller", "fantasy", "romance", "sci-fi", "crime"])
    ):
        for genre in ["action", "comedy", "drama", "horror", "thriller", "fantasy", "romance", "sci-fi", "crime"]:
            if genre in user_input:
                reply = recommend_by_genre(genre)
                break
        else:
            reply = "❌ No matches found."

    # Case 4: Suggest me <genre>
    elif "suggest me" in user_input:
        genre = user_input.split("suggest me")[-1].strip()
        reply = recommend_by_genre(genre)

    # Case 5: Movie name fallback
    else:
        reply = recommend_by_movie(user_input)

    save_chat(user_input, reply, user_id)
    return {"reply": reply}
