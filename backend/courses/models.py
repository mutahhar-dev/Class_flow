from django.db import models

class CourseDomains(models.Model):
    domain_id = models.AutoField(primary_key=True)
    domain_name = models.CharField(unique=True, max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'course_domains'

    def __str__(self):
        return self.domain_name


class Courses(models.Model):
    course_id = models.AutoField(primary_key=True)
    course_title = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    domain = models.ForeignKey(CourseDomains, models.DO_NOTHING, blank=True, null=True, related_name='courses')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = True
        db_table = 'courses'

    def __str__(self):
        return self.course_title


class Chapters(models.Model):
    chapter_id = models.AutoField(primary_key=True)
    course = models.ForeignKey(Courses, models.DO_NOTHING, related_name='chapters')
    chapter_title = models.CharField(max_length=200)
    chapter_order = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = True
        db_table = 'chapters'

    def __str__(self):
        return f"{self.course.course_title} - {self.chapter_title}"


class CourseTeachers(models.Model):
    course_teacher_id = models.AutoField(primary_key=True)
    course = models.ForeignKey(Courses, models.DO_NOTHING, related_name='teachers')
    teacher = models.ForeignKey('authentication.Users', models.DO_NOTHING, related_name='teaching_courses')
    assigned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'course_teachers'
        unique_together = (('course', 'teacher'),)

    def __str__(self):
        return f"{self.course.course_title} - {self.teacher.full_name}"
