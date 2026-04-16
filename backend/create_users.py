#!/usr/bin/env python
"""
Script to create test users in the database
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from authentication.models import Users, Roles
from django.contrib.auth.hashers import make_password

# Create roles
student_role, _ = Roles.objects.get_or_create(role_name='Student')
teacher_role, _ = Roles.objects.get_or_create(role_name='Teacher')
admin_role, _ = Roles.objects.get_or_create(role_name='Admin')

# Delete existing test users
Users.objects.filter(email__in=['ali@test.com', 'ahmed@test.com', 'admin@test.com']).delete()

# Create test users
user1 = Users.objects.create(
    full_name='Ali Khan',
    email='ali@test.com',
    password_hash=make_password('password123'),
    role=student_role,
    status='active'
)
print(f"✓ Created: {user1.email}")

user2 = Users.objects.create(
    full_name='Ahmed Ali',
    email='ahmed@test.com',
    password_hash=make_password('teacher123'),
    role=teacher_role,
    status='active'
)
print(f"✓ Created: {user2.email}")

user3 = Users.objects.create(
    full_name='Admin User',
    email='admin@test.com',
    password_hash=make_password('admin123'),
    role=admin_role,
    status='active'
)
print(f"✓ Created: {user3.email}")

# Verify
print("\nAll users in database:")
for user in Users.objects.all():
    print(f"  {user.email} (Role: {user.role})")
