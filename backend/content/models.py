from django.db import models

class Topics(models.Model):
    topic_id = models.AutoField(primary_key=True)
    chapter = models.ForeignKey('courses.Chapters', models.DO_NOTHING, related_name='topics')
    topic_title = models.CharField(max_length=200)
    topic_order = models.IntegerField()
    is_quiz_mandatory = models.IntegerField(default=0)
    minimum_quiz_score = models.IntegerField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = True
        db_table = 'topics'

    def __str__(self):
        return self.topic_title


class TopicVideos(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processed', 'Processed'),
        ('failed', 'Failed'),
    ]
    
    video_id = models.AutoField(primary_key=True)
    topic = models.ForeignKey(Topics, models.DO_NOTHING, related_name='videos')
    video_url = models.CharField(max_length=500)
    duration_seconds = models.IntegerField(blank=True, null=True)
    video_status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    ai_analysis_time = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'topic_videos'

    def __str__(self):
        return f"Video for {self.topic.topic_title}"


class TopicSummaries(models.Model):
    summary_id = models.AutoField(primary_key=True)
    topic = models.ForeignKey(Topics, models.DO_NOTHING, related_name='summaries')
    ai_generated_summary = models.TextField()
    edited_summary = models.TextField(blank=True, null=True)
    summary_version = models.IntegerField(default=1)
    generated_at = models.DateTimeField(auto_now_add=True)
    edited_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'topic_summaries'

    def __str__(self):
        return f"Summary for {self.topic.topic_title} (v{self.summary_version})"


class StudentNotes(models.Model):
    note_id = models.AutoField(primary_key=True)
    student = models.ForeignKey('authentication.Users', models.DO_NOTHING, related_name='notes')
    topic = models.ForeignKey(Topics, models.DO_NOTHING, related_name='student_notes')
    note_text = models.TextField()
    is_ai_suggested = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = True
        db_table = 'student_notes'

    def __str__(self):
        return f"Note by {self.student.full_name} on {self.topic.topic_title}"
