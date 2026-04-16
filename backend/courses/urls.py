from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'list', views.CourseViewSet, basename='course')
router.register(r'domains', views.CourseDomainViewSet, basename='domain')
router.register(r'chapters', views.ChapterViewSet, basename='chapter')
router.register(r'teachers', views.CourseTeacherViewSet, basename='courseteacher')

urlpatterns = [
    path('', include(router.urls)),
]
