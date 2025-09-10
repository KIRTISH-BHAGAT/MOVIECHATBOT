import { useState } from "react";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]); // {from: 'user'|'bot', text: string}
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null); // {user_id, username}
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ username: "", password: "" });
  const [authError, setAuthError] = useState("");

  const sendMessage = async () => {
    if (!message.trim() || !user) return;
    setLoading(true);
    setMessages((prev) => [...prev, { from: "user", text: message }]);

    try {
      const res = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message, user_id: user.user_id }),
      });

      const data = await res.json();
      setMessages((prev) => [...prev, { from: "bot", text: data.reply }]);
    } catch (error) {
      setMessages((prev) => [...prev, { from: "bot", text: "⚠️ Error connecting to backend" }]);
      console.error(error);
    }

    setMessage("");
    setLoading(false);
  };

  const genres = [
    "Action", "Sci-Fi", "Horror", "Thriller", "Crime", "Drama", "Fantasy", "Comedy", "Romance"
  ];

  const handleGenreClick = (genre) => {
    if (!user) return;
    setMessage("");
    setLoading(true);
    setMessages((prev) => [...prev, { from: "user", text: `Suggest me ${genre}` }]);
    fetch("http://127.0.0.1:8000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: `suggest me ${genre}`, user_id: user.user_id }),
    })
      .then((res) => res.json())
      .then((data) => setMessages((prev) => [...prev, { from: "bot", text: data.reply }]))
      .catch(() => setMessages((prev) => [...prev, { from: "bot", text: "⚠️ Error connecting to backend" }]))
      .finally(() => setLoading(false));
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch(`http://127.0.0.1:8000/${authMode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authForm),
      });
      if (!res.ok) {
        const data = await res.json();
        setAuthError(data.detail || "Authentication failed");
        return;
      }
      const data = await res.json();
      setUser(data);
      setMessages([]);
    } catch (err) {
      setAuthError("Server error");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-200 flex items-center justify-center p-4">
        <div className="w-full max-w-xs card bg-white shadow-xl border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-center mb-4">{authMode === "login" ? "Login" : "Register"}</h2>
          <form onSubmit={handleAuth} className="flex flex-col gap-3">
            <input
              className="input input-bordered"
              type="text"
              placeholder="Username"
              value={authForm.username}
              onChange={e => setAuthForm(f => ({ ...f, username: e.target.value }))}
              required
            />
            <input
              className="input input-bordered"
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={e => setAuthForm(f => ({ ...f, password: e.target.value }))}
              required
            />
            {authError && <div className="text-red-500 text-sm text-center">{authError}</div>}
            <button className="btn btn-primary" type="submit">{authMode === "login" ? "Login" : "Register"}</button>
          </form>
          <div className="mt-4 text-center text-sm">
            {authMode === "login" ? (
              <>
                Don't have an account?{' '}
                <button className="text-blue-600 underline" onClick={() => { setAuthMode("register"); setAuthError(""); }}>Register</button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button className="text-blue-600 underline" onClick={() => { setAuthMode("login"); setAuthError(""); }}>Login</button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-200 flex items-center justify-center p-4">
      <div className="w-full max-w-xl flex flex-col h-[80vh] bg-white/80 rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-6 text-white text-center">
          <h1 className="text-3xl font-extrabold tracking-tight mb-1">🎬 Movie Chatbot</h1>
          <p className="text-sm opacity-80">Ask about a movie or get recommendations by genre!</p>
          <div className="absolute top-4 right-6">
            <button className="btn btn-xs btn-outline btn-error" onClick={() => { setUser(null); setMessages([]); setAuthForm({ username: "", password: "" }); }}>Logout</button>
          </div>
        </div>
        <div className="flex-1 flex flex-col overflow-y-auto px-4 py-6 gap-2" style={{scrollbarWidth:'thin'}}>
          <div className="flex flex-col gap-3 justify-end min-h-full">
            {messages.length === 0 && (
              <div className="text-center text-gray-400">Start chatting or select a genre below!</div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat ${msg.from === 'user' ? 'chat-end' : 'chat-start'}`}>
                <div className={`chat-bubble ${msg.from === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'} shadow`}>{msg.text}</div>
              </div>
            ))}
            {loading && (
              <div className="chat chat-start">
                <div className="chat-bubble bg-gray-200 text-gray-800 shadow flex items-center gap-2">
                  <span className="loading loading-spinner loading-xs text-primary"></span> Thinking...
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="p-4 border-t bg-white">
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about a movie..."
              className="input input-bordered w-full"
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              className="btn btn-primary"
              disabled={loading}
            >
              Send
            </button>
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {genres.map((genre) => (
              <button
                key={genre}
                onClick={() => handleGenreClick(genre)}
                className="btn btn-outline btn-success btn-xs"
                disabled={loading}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>
      </div>
      <footer className="mt-8 text-gray-400 text-xs">&copy; {new Date().getFullYear()} Movie Chatbot</footer>
    </div>
  );
}

export default App;
