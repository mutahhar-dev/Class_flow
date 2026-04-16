"""
Find occurrences of a name in the database (Users.full_name) and print matching rows.
Run with: python backend/scripts/find_name.py
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users

name = 'syed mutahhar hussain'
# check exact and case-insensitive contains
exact = Users.objects.filter(full_name__iexact=name)
contains = Users.objects.filter(full_name__icontains=name)

if exact.exists():
    print('Exact matches:')
    for u in exact:
        print(f"{u.user_id}: {u.full_name} <{u.email}>")
else:
    print('No exact matches for full_name')

if contains.exists() and not exact.exists():
    print('\nPartial matches (icontains):')
    for u in contains:
        print(f"{u.user_id}: {u.full_name} <{u.email}>")

if not exact.exists() and not contains.exists():
    print('\nNo users found in Users.full_name matching that name.')
