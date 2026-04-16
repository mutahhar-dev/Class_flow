"""
Query the SQLite DB directly for users whose name or email contains 'saad'.
Run with:
  C:/Users/user/Desktop/classflow/.venv/Scripts/python.exe backend/scripts/query_saad_db.py
"""
import sqlite3
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, 'db.sqlite3')

if not os.path.exists(DB_PATH):
    print('Database file not found at', DB_PATH)
    raise SystemExit(1)

conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row
cur = conn.cursor()

term = '%saad%'

query = '''
SELECT u.user_id, u.full_name, u.email, u.status, r.role_id, r.role_name
FROM users u
LEFT JOIN roles r ON u.role_id = r.role_id
WHERE LOWER(u.full_name) LIKE ? OR LOWER(u.email) LIKE ?
'''

cur.execute(query, (term, term))
rows = cur.fetchall()

if not rows:
    print("No users found with 'saad' in name or email.")
else:
    for r in rows:
        print(f"{r['user_id']}: {r['full_name']} <{r['email']}> role_id={r['role_id']} role_name={r['role_name']} status={r['status']}")

conn.close()
