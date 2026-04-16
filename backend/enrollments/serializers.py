from rest_framework import serializers
from .models import CourseStudents


class EnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_email = serializers.CharField(source='student.email', read_only=True)
    course_title = serializers.CharField(source='course.course_title', read_only=True)
    is_completed = serializers.SerializerMethodField()
    
    class Meta:
        model = CourseStudents
        fields = ['course_student_id', 'course', 'course_title', 'student', 'student_name', 'student_email', 'enrolled_at', 'completed_at', 'is_completed']
        read_only_fields = ['course_student_id', 'enrolled_at']
    
    def get_is_completed(self, obj):
        return obj.completed_at is not None


class EnrollmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseStudents
        fields = ['course', 'student']
