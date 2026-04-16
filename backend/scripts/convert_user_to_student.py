"""
Convert a user to the Student role.
Run with: python backend/scripts/convert_user_to_student.py
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users, Roles

email = 'syedmutahharhussain@gmail.com'
try:
    u = Users.objects.get(email__iexact=email)
except Users.DoesNotExist:
    print(f'No user found with email {email}')
    sys.exit(1)

print('Before update:')
print(f'  id: {u.user_id}')
print(f'  full_name: {u.full_name}')
print(f'  email: {u.email}')
print(f'  role: {u.role.role_name if u.role else None}')

# find Student role
try:
    student_role = Roles.objects.get(role_name__iexact='student')
except Roles.DoesNotExist:
    print('No "Student" role found in Roles table. Cannot proceed.')
    sys.exit(1)

# assign role and save
u.role = student_role
u.save()

print('\nAfter update:')
print(f'  id: {u.user_id}')
print(f'  full_name: {u.full_name}')
print(f'  email: {u.email}')
print(f'  role: {u.role.role_name if u.role else None}')
print('\nDone.')
