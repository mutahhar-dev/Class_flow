"""
Standalone script to dump students, teachers, and courses.
Run from the repository root as: `python backend/scripts/dump_db.py`
"""
import os
import sys

# Ensure backend package is on path and Django is configured
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users, Roles
from courses.models import Courses, CourseTeachers
from enrollments.models import CourseStudents

print('\n=== Roles ===')
for r in Roles.objects.all():
    print(f"- {r.role_id}: {r.role_name}")

print('\n=== Students ===')
students = Users.objects.filter(role__role_name__iexact='student')
if not students.exists():
    print('No students found (role name "student" case-insensitive).')
else:
    for u in students:
        print(f"{u.user_id}: {u.full_name} <{u.email}> (status={u.status})")

print('\n=== Teachers ===')
teachers = Users.objects.filter(role__role_name__iexact='teacher')
if not teachers.exists():
    print('No teachers found (role name "teacher" case-insensitive).')
else:
    for u in teachers:
        print(f"{u.user_id}: {u.full_name} <{u.email}> (status={u.status})")

print('\n=== Courses ===')
for c in Courses.objects.all():
    teachers_qs = CourseTeachers.objects.filter(course=c).select_related('teacher')
    teacher_names = [t.teacher.full_name for t in teachers_qs]
    students_count = CourseStudents.objects.filter(course=c).count()
    print(f"{c.course_id}: {c.course_title} — Teachers: {', '.join(teacher_names) or 'None'} — Students: {students_count}")

print('\nDump complete.')
