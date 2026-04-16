from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'topics', views.ContentViewSet, basename='topic')
router.register(r'videos', views.TopicVideoViewSet, basename='topic-video')
router.register(r'summaries', views.TopicSummaryViewSet, basename='topic-summary')
router.register(r'notes', views.StudentNoteViewSet, basename='student-note')

urlpatterns = [
    path('', include(router.urls)),
]
