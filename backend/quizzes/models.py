from django.db import models

class Quizzes(models.Model):
    quiz_id = models.AutoField(primary_key=True)
    topic = models.ForeignKey('content.Topics', models.DO_NOTHING, related_name='quizzes')
    quiz_title = models.CharField(max_length=200)
    pass_marks = models.IntegerField(blank=True, null=True)
    max_attempts = models.IntegerField(blank=True, null=True)
    time_limit_minutes = models.IntegerField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = True
        db_table = 'quizzes'

    def __str__(self):
        return self.quiz_title


class QuizQuestions(models.Model):
    QUESTION_TYPES = [
        ('multiple_choice', 'Multiple Choice'),
        ('true_false', 'True/False'),
        ('short_answer', 'Short Answer'),
    ]
    
    question_id = models.AutoField(primary_key=True)
    quiz = models.ForeignKey(Quizzes, models.DO_NOTHING, related_name='questions')
    question_text = models.TextField()
    question_type = models.CharField(max_length=15, choices=QUESTION_TYPES, default='multiple_choice')
    points = models.IntegerField(default=1)
    ai_generated = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'quiz_questions'

    def __str__(self):
        return f"{self.quiz.quiz_title} - Q{self.question_id}"


class QuizOptions(models.Model):
    option_id = models.AutoField(primary_key=True)
    question = models.ForeignKey(QuizQuestions, models.DO_NOTHING, related_name='options')
    option_text = models.TextField()
    is_correct = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'quiz_options'

    def __str__(self):
        return f"Option {self.option_id} for {self.question.question_text[:30]}"


class QuizAttempts(models.Model):
    attempt_id = models.AutoField(primary_key=True)
    student = models.ForeignKey('authentication.Users', models.DO_NOTHING, related_name='quiz_attempts')
    quiz = models.ForeignKey(Quizzes, models.DO_NOTHING, related_name='attempts')
    score = models.IntegerField(default=0)
    total_possible_score = models.IntegerField()
    percentage_score = models.DecimalField(max_digits=5, decimal_places=2)
    passed = models.IntegerField(blank=True, null=True)
    attempt_number = models.IntegerField(default=1)
    time_taken_seconds = models.IntegerField(blank=True, null=True)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'quiz_attempts'
        unique_together = (('student', 'quiz', 'attempt_number'),)

    def __str__(self):
        return f"{self.student.full_name} - {self.quiz.quiz_title} (Attempt {self.attempt_number})"


class QuizAttemptDetails(models.Model):
    attempt_detail_id = models.AutoField(primary_key=True)
    attempt = models.ForeignKey(QuizAttempts, models.DO_NOTHING, related_name='details')
    question = models.ForeignKey(QuizQuestions, models.DO_NOTHING)
    selected_option = models.ForeignKey(QuizOptions, models.DO_NOTHING, blank=True, null=True)
    short_answer_text = models.TextField(blank=True, null=True)
    is_correct = models.IntegerField(blank=True, null=True)
    points_earned = models.IntegerField(default=0)
    answered_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'quiz_attempt_details'

    def __str__(self):
        return f"Detail for Attempt {self.attempt.attempt_id}"
