from rest_framework import serializers
from .models import Quizzes, QuizQuestions, QuizOptions, QuizAttempts, QuizAttemptDetails


class QuizOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizOptions
        fields = ['option_id', 'question', 'option_text', 'is_correct', 'created_at']
        read_only_fields = ['option_id', 'created_at']


class QuizQuestionSerializer(serializers.ModelSerializer):
    options = QuizOptionSerializer(many=True, read_only=True)
    
    class Meta:
        model = QuizQuestions
        fields = ['question_id', 'quiz', 'question_text', 'question_type', 'points', 'ai_generated', 'options', 'created_at']
        read_only_fields = ['question_id', 'created_at']


class QuizSerializer(serializers.ModelSerializer):
    topic_title = serializers.CharField(source='topic.topic_title', read_only=True)
    questions_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Quizzes
        fields = ['quiz_id', 'topic', 'topic_title', 'quiz_title', 'pass_marks', 'max_attempts', 'time_limit_minutes', 'questions_count', 'created_at', 'updated_at']
        read_only_fields = ['quiz_id', 'created_at', 'updated_at']
    
    def get_questions_count(self, obj):
        return obj.questions.count()


class QuizDetailSerializer(serializers.ModelSerializer):
    topic_title = serializers.CharField(source='topic.topic_title', read_only=True)
    questions = QuizQuestionSerializer(many=True, read_only=True)
    
    class Meta:
        model = Quizzes
        fields = ['quiz_id', 'topic', 'topic_title', 'quiz_title', 'pass_marks', 'max_attempts', 'time_limit_minutes', 'questions', 'created_at', 'updated_at']
        read_only_fields = ['quiz_id', 'created_at', 'updated_at']


class QuizAttemptDetailSerializer(serializers.ModelSerializer):
    question_text = serializers.CharField(source='question.question_text', read_only=True)
    selected_option_text = serializers.CharField(source='selected_option.option_text', read_only=True)
    
    class Meta:
        model = QuizAttemptDetails
        fields = ['attempt_detail_id', 'attempt', 'question', 'question_text', 'selected_option', 'selected_option_text', 'short_answer_text', 'is_correct', 'points_earned', 'answered_at']
        read_only_fields = ['attempt_detail_id', 'answered_at']


class QuizAttemptSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    quiz_title = serializers.CharField(source='quiz.quiz_title', read_only=True)
    details = QuizAttemptDetailSerializer(many=True, read_only=True)
    
    class Meta:
        model = QuizAttempts
        fields = ['attempt_id', 'student', 'student_name', 'quiz', 'quiz_title', 'score', 'total_possible_score', 'percentage_score', 'passed', 'attempt_number', 'time_taken_seconds', 'details', 'started_at', 'completed_at']
        read_only_fields = ['attempt_id', 'started_at', 'completed_at']
