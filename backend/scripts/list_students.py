"""
Print student full names from the database.
Run with: python backend/scripts/list_students.py
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users

students = Users.objects.filter(role__role_name__iexact='student')
if not students.exists():
    print('No students found')
else:
    for s in students:
        print(s.full_name)
