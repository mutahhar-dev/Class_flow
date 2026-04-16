from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from .models import Courses, CourseDomains, Chapters, CourseTeachers
from .serializers import CourseSerializer, CourseDetailSerializer, CourseDomainSerializer, ChapterSerializer, CourseTeacherSerializer


class CourseViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Course CRUD operations
    """
    queryset = Courses.objects.all()
    serializer_class = CourseSerializer
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CourseDetailSerializer
        return CourseSerializer
    
    def list(self, request):
        """List all courses"""
        courses = self.get_queryset()
        serializer = self.get_serializer(courses, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new course"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def retrieve(self, request, pk=None):
        """Retrieve a specific course with chapters"""
        try:
            course = Courses.objects.get(pk=pk)
            serializer = self.get_serializer(course)
            return Response(serializer.data)
        except Courses.DoesNotExist:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def update(self, request, pk=None):
        """Update a course"""
        try:
            course = Courses.objects.get(pk=pk)
            serializer = self.get_serializer(course, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Courses.DoesNotExist:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def destroy(self, request, pk=None):
        """Delete a course"""
        try:
            course = Courses.objects.get(pk=pk)
            course.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Courses.DoesNotExist:
            return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)


class CourseDomainViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Course Domain CRUD operations
    """
    queryset = CourseDomains.objects.all()
    serializer_class = CourseDomainSerializer
    
    def list(self, request):
        """List all course domains"""
        domains = self.get_queryset()
        serializer = self.get_serializer(domains, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new domain"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChapterViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Chapter CRUD operations
    """
    queryset = Chapters.objects.all()
    serializer_class = ChapterSerializer
    
    def list(self, request):
        """List all chapters"""
        chapters = self.get_queryset()
        serializer = self.get_serializer(chapters, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new chapter"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def update(self, request, pk=None):
        """Update a chapter"""
        try:
            chapter = Chapters.objects.get(pk=pk)
            serializer = self.get_serializer(chapter, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Chapters.DoesNotExist:
            return Response({'error': 'Chapter not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def destroy(self, request, pk=None):
        """Delete a chapter"""
        try:
            chapter = Chapters.objects.get(pk=pk)
            chapter.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Chapters.DoesNotExist:
            return Response({'error': 'Chapter not found'}, status=status.HTTP_404_NOT_FOUND)


class CourseTeacherViewSet(viewsets.ModelViewSet):
    """
    ViewSet for assigning/unassigning teachers to courses (admin use)
    """
    queryset = CourseTeachers.objects.all()
    serializer_class = CourseTeacherSerializer

    def list(self, request):
        qs = self.get_queryset()
        course_id = request.query_params.get('course')
        teacher_id = request.query_params.get('teacher')
        if course_id:
            qs = qs.filter(course_id=course_id)
        if teacher_id:
            qs = qs.filter(teacher_id=teacher_id)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            try:
                serializer.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except Exception as e:
                return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, pk=None):
        try:
            ct = CourseTeachers.objects.get(pk=pk)
            ct.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except CourseTeachers.DoesNotExist:
            return Response({'error': 'Assignment not found'}, status=status.HTTP_404_NOT_FOUND)
