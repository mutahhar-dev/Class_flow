from rest_framework import serializers
from .models import Users, Roles


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Roles
        fields = ['role_id', 'role_name', 'created_at']
        read_only_fields = ['role_id', 'created_at']


class UserSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source='role.role_name', read_only=True)
    
    class Meta:
        model = Users
        fields = ['user_id', 'full_name', 'email', 'password_hash', 'role', 'role_name', 'status', 'created_at', 'updated_at']
        read_only_fields = ['user_id', 'created_at', 'updated_at']
        extra_kwargs = {'password_hash': {'write_only': True}}


class UserCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Users
        # Do not allow clients to set `role` during creation; it's forced to Student by the view
        fields = ['full_name', 'email', 'password_hash', 'status']
        extra_kwargs = {'password_hash': {'write_only': True}}


class TeacherApplicationSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(write_only=True, required=True)
    user = UserSerializer(read_only=True)

    class Meta:
        model = None  # filled at runtime to avoid import cycle
        fields = ['application_id', 'user_id', 'user', 'bio', 'qualifications', 'desired_courses', 'demo_links', 'status', 'submitted_at', 'reviewed_at', 'reviewer']
        read_only_fields = ['application_id', 'status', 'submitted_at', 'reviewed_at', 'reviewer', 'user']
