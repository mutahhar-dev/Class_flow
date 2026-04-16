"""
Search for 'abdurrafay' in Users.full_name and Users.email (case-insensitive).
Run with: python backend/scripts/find_abdurrafay.py
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users

q = 'abdurrafay'
results = Users.objects.filter(full_name__icontains=q) | Users.objects.filter(email__icontains=q)
results = results.distinct()

if not results.exists():
    print(f"No users found matching '{q}' in full name or email.")
else:
    print(f"Users matching '{q}':")
    for u in results:
        print(f"{u.user_id}: {u.full_name} <{u.email}> (role={u.role.role_name if u.role else 'None'})")
