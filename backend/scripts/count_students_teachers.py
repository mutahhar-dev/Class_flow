"""
Print total number of students and teachers.
Run with: python backend/scripts/count_students_teachers.py
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users

students_count = Users.objects.filter(role__role_name__iexact='student').count()
teachers_count = Users.objects.filter(role__role_name__iexact='teacher').count()
print(f"Total students: {students_count}")
print(f"Total teachers: {teachers_count}")
