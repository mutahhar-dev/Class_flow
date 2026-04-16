"""
Ensure only one Admin user exists. Demote all Admin users except the earliest-created one to Student.
Run with: python backend/scripts/enforce_single_admin.py
"""
import os
import sys
from django.utils import timezone

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from authentication.models import Users, Roles

try:
    admin_role = Roles.objects.get(role_name__iexact='admin')
    student_role = Roles.objects.get(role_name__iexact='student')
except Roles.DoesNotExist:
    print('Roles table must contain Admin and Student roles.')
    sys.exit(1)

admins = Users.objects.filter(role=admin_role).order_by('created_at')
if not admins.exists():
    print('No admin users found.')
    sys.exit(0)

# Keep the earliest-created admin, demote the rest
keep = admins.first()
print(f"Keeping admin: {keep.user_id} - {keep.full_name} <{keep.email}>")
others = admins.exclude(pk=keep.pk)
if not others.exists():
    print('No other admins to demote.')
    sys.exit(0)

for u in others:
    print(f"Demoting {u.user_id} - {u.full_name} <{u.email}>")
    u.role = student_role
    u.save()

print('Done. Only one admin remains.')
