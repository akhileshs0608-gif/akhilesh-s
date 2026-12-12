import sqlite3
import os

DB_FILE = os.path.join(os.path.dirname(__file__), "users.db")

def init_faai_db():
    conn = sqlite3.connect(DB_FILE)
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS user_registration (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        user_id TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        mentor TEXT DEFAULT 'ben10',
        current_era INTEGER DEFAULT 1,
        current_stage TEXT DEFAULT '1.1',
        spark_gems INTEGER DEFAULT 545,
        battery_streak INTEGER DEFAULT 90,
        strong_topics TEXT DEFAULT 'Abacus,Babbage Gears,Telegraph',
        weak_topics TEXT DEFAULT 'Silicon Microchips,Hardware vs Software',
        registration_date DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    """)

    samples = [
        ('Rahul Sharma', 'rahul10', '123456', 'ben10', 2, '2.3', 545, 90, 'Abacus,Babbage Gears,Giant ENIAC', 'Silicon Microchips,Hardware vs Software'),
        ('Aarav Kumar', 'aarav_pika', '123456', 'ash', 1, '1.4', 620, 100, 'Abacus,Telegraph', 'Punch Cards'),
        ('Priya Verma', 'priya_bheem', '123456', 'bheem', 2, '2.1', 490, 85, 'Simple Machines,Steam Engine', 'Digital Pixels'),
        ('Kiran Patel', 'kiran_jackie', '123456', 'jackie', 3, '3.1', 810, 95, 'Microchips,Internet,Strong Passwords', 'Neural Networks'),
    ]

    for s in samples:
        cur.execute("""
        INSERT OR IGNORE INTO user_registration
        (name, user_id, password, mentor, current_era, current_stage, spark_gems, battery_streak, strong_topics, weak_topics)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, s)

    conn.commit()

    print("=" * 105)
    print("         FIRST AI ACADEMY (FAAI) - user_registration TABLE INITIALIZED         ")
    print("=" * 105)
    cur.execute("SELECT id, name, user_id, mentor, current_era, current_stage, spark_gems, battery_streak FROM user_registration")
    rows = cur.fetchall()
    print(f"{'ID':<4} | {'Name':<16} | {'User ID':<15} | {'Mentor':<10} | {'Era':<4} | {'Stage':<6} | {'Gems':<6} | {'Battery'}")
    print("-" * 105)
    for r in rows:
        print(f"{r[0]:<4} | {r[1]:<16} | {r[2]:<15} | {r[3]:<10} | {r[4]:<4} | {r[5]:<6} | {r[6]:<6} | {r[7]}%")
    print("=" * 105)
    conn.close()

if __name__ == "__main__":
    init_faai_db()
