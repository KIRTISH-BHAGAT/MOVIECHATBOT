import sqlite3

conn = sqlite3.connect("db.sqlite3")
cursor = conn.cursor()
cursor.execute("SELECT user_message, bot_reply, timestamp FROM chats")
for row in cursor.fetchall():
    print("User:", row[0])
    print("Bot:", row[1])
    print("Time:", row[2])
    print("---")
conn.close()
