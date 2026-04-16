"""
Find user by name 'saad bin munir' and print role details.
Run: C:/Users/user/Desktop/classflow/.venv/Scripts/python.exe backend/scripts/find_saad.py
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users


# search term (case-insensitive contains) to find partial matches
name = 'saad'

matches = Users.objects.filter(full_name__icontains=name)

if not matches.exists():
    print(f"No users found matching '{name}'")
else:
    for u in matches:
        role_name = u.role.role_name if u.role else 'No role'
        role_id = getattr(u.role, 'role_id', None) if u.role else None
        print(f"{u.user_id}: {u.full_name} <{u.email}> — role_id={role_id} role_name={role_name} status={u.status}")
