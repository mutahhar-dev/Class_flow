from rest_framework import serializers
from .models import TopicProgress


class TopicProgressSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    topic_title = serializers.CharField(source='topic.topic_title', read_only=True)
    completion_percentage = serializers.SerializerMethodField()
    
    class Meta:
        model = TopicProgress
        fields = ['progress_id', 'student', 'student_name', 'topic', 'topic_title', 'video_watched', 'summary_read', 'quiz_passed', 'is_completed', 'completion_percentage', 'last_accessed', 'completed_at']
        read_only_fields = ['progress_id', 'last_accessed']
    
    def get_completion_percentage(self, obj):
        total_steps = 3  # video, summary, quiz
        completed_steps = obj.video_watched + obj.summary_read + obj.quiz_passed
        return round((completed_steps / total_steps) * 100, 2)


class TopicProgressCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = TopicProgress
        fields = ['student', 'topic', 'video_watched', 'summary_read', 'quiz_passed', 'is_completed', 'completed_at']
