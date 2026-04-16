from django.db import models

class CourseStudents(models.Model):
    course_student_id = models.AutoField(primary_key=True)
    course = models.ForeignKey('courses.Courses', models.DO_NOTHING, related_name='enrollments')
    student = models.ForeignKey('authentication.Users', models.DO_NOTHING, related_name='enrollments')
    enrolled_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'course_students'
        unique_together = (('course', 'student'),)

    def __str__(self):
        return f"{self.student.full_name} enrolled in {self.course.course_title}"
