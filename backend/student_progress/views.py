from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from drf_spectacular.utils import extend_schema
from .models import TopicProgress
from .serializers import TopicProgressSerializer, TopicProgressCreateSerializer


class ProgressViewSet(viewsets.ModelViewSet):
    """ViewSet for Student Progress CRUD operations"""
    queryset = TopicProgress.objects.all()
    serializer_class = TopicProgressSerializer
    
    def list(self, request):
        """List all progress records with optional student filter"""
        progress = self.get_queryset()
        
        # Filter by student if provided
        student_id = request.query_params.get('student')
        if student_id:
            progress = progress.filter(student_id=student_id)
        
        serializer = self.get_serializer(progress, many=True)
        return Response({'results': serializer.data})
    
    def create(self, request):
        """Create new progress record"""
        serializer = TopicProgressCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            progress = TopicProgress.objects.get(progress_id=serializer.data.get('progress_id', serializer.instance.progress_id))
            response_serializer = self.get_serializer(progress)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def retrieve(self, request, pk=None):
        """Retrieve specific progress record"""
        try:
            progress = TopicProgress.objects.get(pk=pk)
            serializer = self.get_serializer(progress)
            return Response(serializer.data)
        except TopicProgress.DoesNotExist:
            return Response({'error': 'Progress record not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def update(self, request, pk=None):
        """Update progress record"""
        try:
            progress = TopicProgress.objects.get(pk=pk)
            serializer = TopicProgressCreateSerializer(progress, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                response_serializer = self.get_serializer(progress)
                return Response(response_serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except TopicProgress.DoesNotExist:
            return Response({'error': 'Progress record not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def destroy(self, request, pk=None):
        """Delete progress record"""
        try:
            progress = TopicProgress.objects.get(pk=pk)
            progress.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except TopicProgress.DoesNotExist:
            return Response({'error': 'Progress record not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['get'])
    def by_student(self, request):
        """Get all progress for a specific student"""
        student_id = request.query_params.get('student_id')
        if not student_id:
            return Response({'error': 'student_id parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        progress = self.get_queryset().filter(student_id=student_id)
        serializer = self.get_serializer(progress, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_topic(self, request):
        """Get all progress for a specific topic"""
        topic_id = request.query_params.get('topic_id')
        if not topic_id:
            return Response({'error': 'topic_id parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        progress = self.get_queryset().filter(topic_id=topic_id)
        serializer = self.get_serializer(progress, many=True)
        return Response(serializer.data)
