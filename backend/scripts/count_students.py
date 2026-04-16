"""
Print total number of students in the system.
Run with: python backend/scripts/count_students.py
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users

count = Users.objects.filter(role__role_name__iexact='student').count()
print(f"Total students: {count}")
