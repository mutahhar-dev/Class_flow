from rest_framework import viewsets, status
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from .models import Quizzes, QuizQuestions, QuizOptions, QuizAttempts, QuizAttemptDetails
from .serializers import (QuizSerializer, QuizDetailSerializer, QuizQuestionSerializer, 
                          QuizOptionSerializer, QuizAttemptSerializer, QuizAttemptDetailSerializer)


class QuizViewSet(viewsets.ModelViewSet):
    """ViewSet for Quiz CRUD operations"""
    queryset = Quizzes.objects.all()
    serializer_class = QuizSerializer
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return QuizDetailSerializer
        return QuizSerializer
    
    def list(self, request):
        """List all quizzes"""
        quizzes = self.get_queryset()
        serializer = self.get_serializer(quizzes, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new quiz"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def retrieve(self, request, pk=None):
        """Retrieve a specific quiz with questions"""
        try:
            quiz = Quizzes.objects.get(pk=pk)
            serializer = self.get_serializer(quiz)
            return Response(serializer.data)
        except Quizzes.DoesNotExist:
            return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def update(self, request, pk=None):
        """Update a quiz"""
        try:
            quiz = Quizzes.objects.get(pk=pk)
            serializer = self.get_serializer(quiz, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Quizzes.DoesNotExist:
            return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def destroy(self, request, pk=None):
        """Delete a quiz"""
        try:
            quiz = Quizzes.objects.get(pk=pk)
            quiz.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Quizzes.DoesNotExist:
            return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)


class QuizQuestionViewSet(viewsets.ModelViewSet):
    """ViewSet for Quiz Question CRUD operations"""
    queryset = QuizQuestions.objects.all()
    serializer_class = QuizQuestionSerializer
    
    def list(self, request):
        """List all quiz questions"""
        questions = self.get_queryset()
        serializer = self.get_serializer(questions, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new quiz question"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class QuizOptionViewSet(viewsets.ModelViewSet):
    """ViewSet for Quiz Option CRUD operations"""
    queryset = QuizOptions.objects.all()
    serializer_class = QuizOptionSerializer
    
    def list(self, request):
        """List all quiz options"""
        options = self.get_queryset()
        serializer = self.get_serializer(options, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new quiz option"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class QuizAttemptViewSet(viewsets.ModelViewSet):
    """ViewSet for Quiz Attempt CRUD operations"""
    queryset = QuizAttempts.objects.all()
    serializer_class = QuizAttemptSerializer
    
    def list(self, request):
        """List all quiz attempts"""
        attempts = self.get_queryset()
        serializer = self.get_serializer(attempts, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new quiz attempt"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def retrieve(self, request, pk=None):
        """Retrieve a specific quiz attempt"""
        try:
            attempt = QuizAttempts.objects.get(pk=pk)
            serializer = self.get_serializer(attempt)
            return Response(serializer.data)
        except QuizAttempts.DoesNotExist:
            return Response({'error': 'Quiz attempt not found'}, status=status.HTTP_404_NOT_FOUND)
