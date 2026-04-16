"""
List students who have signed up but are not enrolled in any course.
Run with: python backend/scripts/check_unenrolled_students.py
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from django.db.models import Count
from authentication.models import Users

qs = (
    Users.objects
    .filter(role__role_name__iexact='student')
    .annotate(enroll_count=Count('enrollments'))
    .filter(enroll_count=0)
)

if not qs.exists():
    print('No students found who are not enrolled in any course.')
else:
    print('\nStudents with no enrollments:')
    for s in qs:
        print(f"{s.user_id}: {s.full_name} <{s.email}> — enrollments={s.enroll_count}")
