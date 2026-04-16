from rest_framework import viewsets, status
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from .models import Topics, TopicVideos, TopicSummaries, StudentNotes
from .serializers import (TopicSerializer, TopicDetailSerializer, TopicVideoSerializer, 
                          TopicSummarySerializer, StudentNoteSerializer)


class ContentViewSet(viewsets.ModelViewSet):
    """ViewSet for Topic/Content CRUD operations"""
    queryset = Topics.objects.all()
    serializer_class = TopicSerializer
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return TopicDetailSerializer
        return TopicSerializer
    
    def list(self, request):
        """List all topics"""
        topics = self.get_queryset()
        serializer = self.get_serializer(topics, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create new topic"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def retrieve(self, request, pk=None):
        """Retrieve specific topic with videos and summaries"""
        try:
            topic = Topics.objects.get(pk=pk)
            serializer = self.get_serializer(topic)
            return Response(serializer.data)
        except Topics.DoesNotExist:
            return Response({'error': 'Topic not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def update(self, request, pk=None):
        """Update topic"""
        try:
            topic = Topics.objects.get(pk=pk)
            serializer = self.get_serializer(topic, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Topics.DoesNotExist:
            return Response({'error': 'Topic not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def destroy(self, request, pk=None):
        """Delete topic"""
        try:
            topic = Topics.objects.get(pk=pk)
            topic.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Topics.DoesNotExist:
            return Response({'error': 'Topic not found'}, status=status.HTTP_404_NOT_FOUND)


class TopicVideoViewSet(viewsets.ModelViewSet):
    """ViewSet for Topic Video CRUD operations"""
    queryset = TopicVideos.objects.all()
    serializer_class = TopicVideoSerializer
    
    def list(self, request):
        """List all topic videos"""
        videos = self.get_queryset()
        serializer = self.get_serializer(videos, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create new topic video"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TopicSummaryViewSet(viewsets.ModelViewSet):
    """ViewSet for Topic Summary CRUD operations"""
    queryset = TopicSummaries.objects.all()
    serializer_class = TopicSummarySerializer
    
    def list(self, request):
        """List all topic summaries"""
        summaries = self.get_queryset()
        serializer = self.get_serializer(summaries, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create new topic summary"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class StudentNoteViewSet(viewsets.ModelViewSet):
    """ViewSet for Student Note CRUD operations"""
    queryset = StudentNotes.objects.all()
    serializer_class = StudentNoteSerializer
    
    def list(self, request):
        """List all student notes"""
        notes = self.get_queryset()
        serializer = self.get_serializer(notes, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create new student note"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
