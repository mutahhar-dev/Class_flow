"""
Show user details and enrollments for a given email.
Run with: python backend/scripts/show_user_by_email.py
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users
from enrollments.models import CourseStudents

email = 'syedmutahharhussain@gmail.com'
try:
    u = Users.objects.get(email__iexact=email)
except Users.DoesNotExist:
    print(f'No user found with email {email}')
    sys.exit(0)

print('User:')
print(f'  id: {u.user_id}')
print(f'  full_name: {u.full_name}')
print(f'  email: {u.email}')
print(f'  role: {u.role.role_name if u.role else None}')
print(f'  status: {u.status}')
print(f'  created_at: {u.created_at}')

enrollments = CourseStudents.objects.filter(student=u).select_related('course')
if not enrollments.exists():
    print('\nThis user is not enrolled in any courses.')
else:
    print('\nEnrollments:')
    for e in enrollments:
        print(f"  - {e.course.course_id}: {e.course.course_title} (enrolled_at={e.enrolled_at})")
