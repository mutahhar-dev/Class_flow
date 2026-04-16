from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from drf_spectacular.utils import extend_schema
from .models import CourseStudents
from .serializers import EnrollmentSerializer, EnrollmentCreateSerializer


class EnrollmentViewSet(viewsets.ModelViewSet):
    """ViewSet for Enrollment CRUD operations"""
    queryset = CourseStudents.objects.all()
    serializer_class = EnrollmentSerializer
    
    def list(self, request):
        """List all enrollments with optional student filter"""
        enrollments = self.get_queryset()
        
        # Filter by student if provided
        student_id = request.query_params.get('student')
        if student_id:
            enrollments = enrollments.filter(student_id=student_id)
        
        serializer = self.get_serializer(enrollments, many=True)
        return Response({'results': serializer.data})
    
    def create(self, request):
        """Create a new enrollment"""
        serializer = EnrollmentCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            enrollment = CourseStudents.objects.get(pk=serializer.data['course_student_id'])
            response_serializer = self.get_serializer(enrollment)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def retrieve(self, request, pk=None):
        """Retrieve a specific enrollment"""
        try:
            enrollment = CourseStudents.objects.get(pk=pk)
            serializer = self.get_serializer(enrollment)
            return Response(serializer.data)
        except CourseStudents.DoesNotExist:
            return Response({'error': 'Enrollment not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def update(self, request, pk=None):
        """Update an enrollment"""
        try:
            enrollment = CourseStudents.objects.get(pk=pk)
            serializer = self.get_serializer(enrollment, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except CourseStudents.DoesNotExist:
            return Response({'error': 'Enrollment not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def destroy(self, request, pk=None):
        """Delete an enrollment"""
        try:
            enrollment = CourseStudents.objects.get(pk=pk)
            enrollment.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except CourseStudents.DoesNotExist:
            return Response({'error': 'Enrollment not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['get'])
    def by_student(self, request):
        """Get all enrollments for a specific student"""
        student_id = request.query_params.get('student_id')
        if not student_id:
            return Response({'error': 'student_id parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        enrollments = self.get_queryset().filter(student_id=student_id)
        serializer = self.get_serializer(enrollments, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_course(self, request):
        """Get all enrollments for a specific course"""
        course_id = request.query_params.get('course_id')
        if not course_id:
            return Response({'error': 'course_id parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        enrollments = self.get_queryset().filter(course_id=course_id)
        serializer = self.get_serializer(enrollments, many=True)
        return Response(serializer.data)
