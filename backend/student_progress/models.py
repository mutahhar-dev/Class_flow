from django.db import models

class TopicProgress(models.Model):
    progress_id = models.AutoField(primary_key=True)
    student = models.ForeignKey('authentication.Users', models.DO_NOTHING, related_name='topic_progress')
    topic = models.ForeignKey('content.Topics', models.DO_NOTHING, related_name='student_progress')
    video_watched = models.IntegerField(default=0)
    summary_read = models.IntegerField(default=0)
    quiz_passed = models.IntegerField(default=0)
    is_completed = models.IntegerField(default=0)
    last_accessed = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'topic_progress'
        unique_together = (('student', 'topic'),)

    def __str__(self):
        return f"{self.student.full_name} - {self.topic.topic_title} Progress"
