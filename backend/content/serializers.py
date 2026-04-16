from rest_framework import serializers
from .models import Topics, TopicVideos, TopicSummaries, StudentNotes


class TopicVideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = TopicVideos
        fields = ['video_id', 'topic', 'video_url', 'duration_seconds', 'video_status', 'ai_analysis_time', 'created_at']
        read_only_fields = ['video_id', 'created_at']


class TopicSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = TopicSummaries
        fields = ['summary_id', 'topic', 'ai_generated_summary', 'edited_summary', 'summary_version', 'generated_at', 'edited_at']
        read_only_fields = ['summary_id', 'generated_at']


class TopicSerializer(serializers.ModelSerializer):
    chapter_title = serializers.CharField(source='chapter.chapter_title', read_only=True)
    videos_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Topics
        fields = ['topic_id', 'chapter', 'chapter_title', 'topic_title', 'topic_order', 'is_quiz_mandatory', 'minimum_quiz_score', 'videos_count', 'created_at', 'updated_at']
        read_only_fields = ['topic_id', 'created_at', 'updated_at']
    
    def get_videos_count(self, obj):
        return obj.videos.count()


class TopicDetailSerializer(serializers.ModelSerializer):
    chapter_title = serializers.CharField(source='chapter.chapter_title', read_only=True)
    videos = TopicVideoSerializer(many=True, read_only=True)
    summaries = TopicSummarySerializer(many=True, read_only=True)
    
    class Meta:
        model = Topics
        fields = ['topic_id', 'chapter', 'chapter_title', 'topic_title', 'topic_order', 'is_quiz_mandatory', 'minimum_quiz_score', 'videos', 'summaries', 'created_at', 'updated_at']
        read_only_fields = ['topic_id', 'created_at', 'updated_at']


class StudentNoteSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    topic_title = serializers.CharField(source='topic.topic_title', read_only=True)
    
    class Meta:
        model = StudentNotes
        fields = ['note_id', 'student', 'student_name', 'topic', 'topic_title', 'note_text', 'is_ai_suggested', 'created_at', 'updated_at']
        read_only_fields = ['note_id', 'created_at', 'updated_at']
