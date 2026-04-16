from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from authentication.models import Users
from courses.models import Courses
from enrollments.models import CourseStudents
from courses.models import CourseTeachers

@api_view(['GET'])
def api_root(request):
    """
    API root endpoint
    """
    return Response({
        'message': 'Welcome to AI based Education System API',
        'endpoints': {
            'health': '/api/health/',
            'admin': '/admin/',
        }
    })

@api_view(['GET'])
def health_check(request):
    """
    Health check endpoint
    """
    return Response({
        'status': 'healthy',
        'message': 'API is running'
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
def platform_stats(request):
    """Return high level platform statistics for admin overview"""
    try:
        total_students = Users.objects.filter(role__role_name__iexact='Student').count()
        total_teachers = Users.objects.filter(role__role_name__iexact='Teacher').count()
        total_courses = Courses.objects.count()
        total_enrollments = CourseStudents.objects.count()
        active_courses = CourseStudents.objects.values('course').distinct().count()

        # Courses with teacher names sample
        courses_with_teachers = []
        for c in Courses.objects.all()[:8]:
            teachers = [ct.teacher.full_name for ct in c.teachers.all()]
            courses_with_teachers.append({
                'course_id': c.course_id,
                'course_title': c.course_title,
                'teachers': teachers,
                'students_count': CourseStudents.objects.filter(course=c).count()
            })

        return Response({
            'total_students': total_students,
            'total_teachers': total_teachers,
            'total_courses': total_courses,
            'total_enrollments': total_enrollments,
            'active_courses': active_courses,
            'courses_sample': courses_with_teachers
        })
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
