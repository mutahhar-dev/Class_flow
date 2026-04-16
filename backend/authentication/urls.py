from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='user')
router.register(r'roles', views.RoleViewSet, basename='role')

urlpatterns = [
    path('', include(router.urls)),
    path('register/', views.register_user, name='register'),
    path('login/', views.login_user, name='login'),
    path('logout/', views.logout_user, name='logout'),
    path('teacher_applications/', views.list_teacher_applications, name='teacher-applications-list'),
    path('teacher_applications/create/', views.create_teacher_application, name='teacher-application-create'),
    path('teacher_applications/<int:app_id>/approve/', views.approve_teacher_application, name='teacher-application-approve'),
    path('teacher_applications/<int:app_id>/reject/', views.reject_teacher_application, name='teacher-application-reject'),
]
