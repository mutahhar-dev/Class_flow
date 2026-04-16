from rest_framework import serializers
from .models import Courses, CourseDomains, Chapters, CourseTeachers


class CourseDomainSerializer(serializers.ModelSerializer):
    class Meta:
        model = CourseDomains
        fields = ['domain_id', 'domain_name', 'created_at']
        read_only_fields = ['domain_id', 'created_at']


class ChapterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chapters
        fields = ['chapter_id', 'course', 'chapter_title', 'chapter_order', 'created_at', 'updated_at']
        read_only_fields = ['chapter_id', 'created_at', 'updated_at']


class CourseSerializer(serializers.ModelSerializer):
    domain_name = serializers.CharField(source='domain.domain_name', read_only=True)
    chapters_count = serializers.SerializerMethodField()
    teachers = serializers.SerializerMethodField()
    
    class Meta:
        model = Courses
        fields = ['course_id', 'course_title', 'description', 'domain', 'domain_name', 'chapters_count', 'teachers', 'created_at', 'updated_at']
        read_only_fields = ['course_id', 'created_at', 'updated_at']
    
    def get_chapters_count(self, obj):
        return obj.chapters.count()

    def get_teachers(self, obj):
        teachers = []
        for ct in obj.teachers.all():
            t = ct.teacher
            teachers.append({
                'teacher_id': getattr(t, 'user_id', None),
                'teacher_name': getattr(t, 'full_name', '')
            })
        return teachers


class CourseDetailSerializer(serializers.ModelSerializer):
    domain_name = serializers.CharField(source='domain.domain_name', read_only=True)
    chapters = ChapterSerializer(many=True, read_only=True)
    
    class Meta:
        model = Courses
        fields = ['course_id', 'course_title', 'description', 'domain', 'domain_name', 'chapters', 'created_at', 'updated_at']
        read_only_fields = ['course_id', 'created_at', 'updated_at']


class CourseTeacherSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.course_title', read_only=True)
    teacher_name = serializers.CharField(source='teacher.full_name', read_only=True)
    
    class Meta:
        model = CourseTeachers
        fields = ['course_teacher_id', 'course', 'course_title', 'teacher', 'teacher_name', 'assigned_at']
        read_only_fields = ['course_teacher_id', 'assigned_at']
