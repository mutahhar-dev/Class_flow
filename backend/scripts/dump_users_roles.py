"""
Dump all users and their roles using Django ORM.
Run with the project's virtualenv Python.
"""
import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users, Roles

print('Roles:')
for r in Roles.objects.all():
    print(f"{r.role_id}: {r.role_name}")

print('\nUsers:')
qs = Users.objects.all().select_related('role').order_by('user_id')
for u in qs:
    role_name = u.role.role_name if u.role else 'No role'
    role_id = getattr(u.role, 'role_id', None) if u.role else None
    print(f"{u.user_id}: {u.full_name} <{u.email}> — role_id={role_id} role_name={role_name} status={u.status}")
