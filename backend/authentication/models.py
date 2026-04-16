from django.db import models

class Roles(models.Model):
    role_id = models.AutoField(primary_key=True)
    role_name = models.CharField(unique=True, max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'roles'

    def __str__(self):
        return self.role_name


class Users(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('suspended', 'Suspended'),
    ]
    
    user_id = models.AutoField(primary_key=True)
    full_name = models.CharField(max_length=100)
    email = models.CharField(unique=True, max_length=100)
    password_hash = models.CharField(max_length=255)
    role = models.ForeignKey(Roles, models.DO_NOTHING, blank=True, null=True, related_name='users')
    status = models.CharField(max_length=9, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = True
        db_table = 'users'

    def __str__(self):
        return self.email


class TeacherApplication(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]

    application_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(Users, models.CASCADE, related_name='teacher_applications')
    bio = models.TextField(blank=True, null=True)
    qualifications = models.TextField(blank=True, null=True)
    # store comma-separated course ids or JSON array as string
    desired_courses = models.TextField(blank=True, null=True)
    demo_links = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(blank=True, null=True)
    reviewer = models.ForeignKey(Users, models.DO_NOTHING, blank=True, null=True, related_name='reviewed_applications')

    class Meta:
        managed = True
        db_table = 'teacher_applications'

    def __str__(self):
        return f"Application {self.application_id} - {self.user.full_name} - {self.status}"
