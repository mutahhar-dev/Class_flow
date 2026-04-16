from rest_framework import viewsets, status
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from quizzes.models import QuizAttemptDetails
from quizzes.serializers import QuizAttemptDetailSerializer


class SubmissionViewSet(viewsets.ModelViewSet):
    """ViewSet for Student Submission CRUD operations"""
    queryset = QuizAttemptDetails.objects.all()
    serializer_class = QuizAttemptDetailSerializer
    
    def list(self, request):
        """List all submissions"""
        submissions = self.get_queryset()
        serializer = self.get_serializer(submissions, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create new submission"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def retrieve(self, request, pk=None):
        """Retrieve specific submission"""
        try:
            submission = QuizAttemptDetails.objects.get(pk=pk)
            serializer = self.get_serializer(submission)
            return Response(serializer.data)
        except QuizAttemptDetails.DoesNotExist:
            return Response({'error': 'Submission not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def update(self, request, pk=None):
        """Update submission"""
        try:
            submission = QuizAttemptDetails.objects.get(pk=pk)
            serializer = self.get_serializer(submission, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except QuizAttemptDetails.DoesNotExist:
            return Response({'error': 'Submission not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def destroy(self, request, pk=None):
        """Delete submission"""
        try:
            submission = QuizAttemptDetails.objects.get(pk=pk)
            submission.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except QuizAttemptDetails.DoesNotExist:
            return Response({'error': 'Submission not found'}, status=status.HTTP_404_NOT_FOUND)
