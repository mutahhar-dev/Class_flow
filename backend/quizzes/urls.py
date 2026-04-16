from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'', views.QuizViewSet, basename='quiz')
router.register(r'questions', views.QuizQuestionViewSet, basename='quiz-question')
router.register(r'options', views.QuizOptionViewSet, basename='quiz-option')
router.register(r'attempts', views.QuizAttemptViewSet, basename='quiz-attempt')

urlpatterns = [
    path('', include(router.urls)),
]
