"""
Quick Test Script to Create Sample Data for ClassFlow
Run this after starting Django server
"""

from django.contrib.auth.hashers import make_password
from authentication.models import Users, Roles
from courses.models import Courses, CourseDomains, Chapters
from content.models import Topics, TopicVideos, TopicSummaries
from enrollments.models import CourseStudents
from quizzes.models import Quizzes, QuizQuestions, QuizOptions

def create_test_data():
    print("Creating test data...")
    
    # 1. CREATE ROLES
    print("\n1. Creating roles...")
    student_role, _ = Roles.objects.get_or_create(role_id=3, defaults={'role_name': 'Student'})
    teacher_role, _ = Roles.objects.get_or_create(role_id=2, defaults={'role_name': 'Teacher'})
    admin_role, _ = Roles.objects.get_or_create(role_id=1, defaults={'role_name': 'Admin'})
    print("✅ Roles created")
    
    # 2. CREATE TEST USERS
    print("\n2. Creating test users...")
    
    # Student
    student, created = Users.objects.get_or_create(
        email='ali@test.com',
        defaults={
            'full_name': 'Ali Khan',
            'password_hash': make_password('password123'),
            'role': student_role,
            'status': 'active'
        }
    )
    if created:
        print(f"✅ Student created: {student.email} (password: password123)")
    else:
        print(f"ℹ️  Student already exists: {student.email}")
    
    # Teacher
    teacher, created = Users.objects.get_or_create(
        email='ahmed@test.com',
        defaults={
            'full_name': 'Ahmed Raza',
            'password_hash': make_password('teacher123'),
            'role': teacher_role,
            'status': 'active'
        }
    )
    if created:
        print(f"✅ Teacher created: {teacher.email} (password: teacher123)")
    else:
        print(f"ℹ️  Teacher already exists: {teacher.email}")
    
    # Admin
    admin, created = Users.objects.get_or_create(
        email='admin@test.com',
        defaults={
            'full_name': 'Admin User',
            'password_hash': make_password('admin123'),
            'role': admin_role,
            'status': 'active'
        }
    )
    if created:
        print(f"✅ Admin created: {admin.email} (password: admin123)")
    else:
        print(f"ℹ️  Admin already exists: {admin.email}")
    
    # 3. CREATE COURSE DOMAINS
    print("\n3. Creating course domains...")
    physics_domain, _ = CourseDomains.objects.get_or_create(domain_name='Physics')
    math_domain, _ = CourseDomains.objects.get_or_create(domain_name='Mathematics')
    chemistry_domain, _ = CourseDomains.objects.get_or_create(domain_name='Chemistry')
    print("✅ Domains created")
    
    # 4. CREATE COURSES
    print("\n4. Creating courses...")
    
    physics_course, created = Courses.objects.get_or_create(
        course_title='Physics 5090 – Waves & Optics',
        defaults={
            'description': 'Complete course for Cambridge O-Level Physics covering waves, optics, and light',
            'domain': physics_domain
        }
    )
    if created:
        print(f"✅ Course created: {physics_course.course_title}")
    else:
        print(f"ℹ️  Course already exists: {physics_course.course_title}")
    
    math_course, created = Courses.objects.get_or_create(
        course_title='Mathematics 4024 – Algebra Essentials',
        defaults={
            'description': 'Core algebra concepts for O-Level Mathematics',
            'domain': math_domain
        }
    )
    if created:
        print(f"✅ Course created: {math_course.course_title}")
    
    # Assign teacher to courses
    print("\n5b. Assigning teachers to courses...")
    from courses.models import CourseTeachers
    ct1, created_ct1 = CourseTeachers.objects.get_or_create(course=physics_course, teacher=teacher)
    ct2, created_ct2 = CourseTeachers.objects.get_or_create(course=math_course, teacher=teacher)
    if created_ct1:
        print(f"✅ Assigned {teacher.full_name} to {physics_course.course_title}")
    if created_ct2:
        print(f"✅ Assigned {teacher.full_name} to {math_course.course_title}")
    
    # 5. CREATE CHAPTERS
    print("\n5. Creating chapters...")
    
    chapter1, created = Chapters.objects.get_or_create(
        course=physics_course,
        chapter_title='Chapter 1: Introduction to Waves',
        defaults={'chapter_order': 1}
    )
    if created:
        print(f"✅ Chapter created: {chapter1.chapter_title}")
    
    chapter2, created = Chapters.objects.get_or_create(
        course=physics_course,
        chapter_title='Chapter 2: Refraction and Lenses',
        defaults={'chapter_order': 2}
    )
    if created:
        print(f"✅ Chapter created: {chapter2.chapter_title}")
    
    # 6. CREATE TOPICS
    print("\n6. Creating topics...")
    
    topic1, created = Topics.objects.get_or_create(
        chapter=chapter1,
        topic_title='Wave Properties',
        defaults={
            'topic_order': 1,
            'is_quiz_mandatory': 1,
            'minimum_quiz_score': 60
        }
    )
    if created:
        print(f"✅ Topic created: {topic1.topic_title}")
    
    topic2, created = Topics.objects.get_or_create(
        chapter=chapter1,
        topic_title='Refraction & Snell\'s Law',
        defaults={
            'topic_order': 2,
            'is_quiz_mandatory': 1,
            'minimum_quiz_score': 70
        }
    )
    if created:
        print(f"✅ Topic created: {topic2.topic_title}")
    
    # 7. CREATE TOPIC VIDEOS
    print("\n7. Creating topic videos...")
    
    video1, created = TopicVideos.objects.get_or_create(
        topic=topic1,
        defaults={
            'video_url': 'https://example.com/videos/waves-intro.mp4',
            'duration_seconds': 1080,
            'video_status': 'processed'
        }
    )
    if created:
        print(f"✅ Video created for: {topic1.topic_title}")
    
    # 8. CREATE AI SUMMARIES
    print("\n8. Creating AI summaries...")
    
    summary1, created = TopicSummaries.objects.get_or_create(
        topic=topic1,
        defaults={
            'ai_generated_summary': 'Waves transfer energy without transferring matter. Key concepts include wavelength, frequency, amplitude, and wave speed. The fundamental formula is v = fλ. Waves can be classified as transverse or longitudinal based on particle motion.',
            'summary_version': 1
        }
    )
    if created:
        print(f"✅ AI Summary created for: {topic1.topic_title}")
    
    # 9. CREATE QUIZZES
    print("\n9. Creating quizzes...")
    
    quiz1, created = Quizzes.objects.get_or_create(
        topic=topic1,
        defaults={
            'quiz_title': 'Wave Properties Quiz',
            'pass_marks': 60,
            'max_attempts': 3,
            'time_limit_minutes': 15
        }
    )
    if created:
        print(f"✅ Quiz created: {quiz1.quiz_title}")
        
        # CREATE QUESTIONS
        q1 = QuizQuestions.objects.create(
            quiz=quiz1,
            question_text='What is the formula relating wave speed, frequency, and wavelength?',
            question_type='multiple_choice',
            points=10,
            ai_generated=1
        )
        
        # CREATE OPTIONS
        QuizOptions.objects.create(question=q1, option_text='v = fλ', is_correct=1)
        QuizOptions.objects.create(question=q1, option_text='v = f/λ', is_correct=0)
        QuizOptions.objects.create(question=q1, option_text='v = λ/f', is_correct=0)
        QuizOptions.objects.create(question=q1, option_text='v = f + λ', is_correct=0)
        
        print("✅ Quiz questions and options created")
    
    # 10. ENROLL STUDENT IN COURSE
    print("\n10. Enrolling student in course...")
    
    enrollment, created = CourseStudents.objects.get_or_create(
        course=physics_course,
        student=student
    )
    if created:
        print(f"✅ {student.full_name} enrolled in {physics_course.course_title}")
    else:
        print(f"ℹ️  {student.full_name} already enrolled in {physics_course.course_title}")
    
    # SUMMARY
    print("\n" + "="*60)
    print("✅ TEST DATA CREATION COMPLETE!")
    print("="*60)
    print("\n📝 Test Credentials:")
    print("-" * 60)
    print(f"Student: {student.email} | password: password123")
    print(f"Teacher: {teacher.email} | password: teacher123")
    print(f"Admin:   {admin.email} | password: admin123")
    print("-" * 60)
    print("\n🚀 You can now:")
    print("1. Visit http://localhost:5173")
    print("2. Click 'Student Login'")
    print("3. Login with ali@test.com / password123")
    print("4. Explore your dashboard and courses!")
    print("\n💡 API Documentation: http://localhost:8000/api/docs/")
    print("="*60)

if __name__ == '__main__':
    create_test_data()
