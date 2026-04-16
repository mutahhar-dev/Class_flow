from rest_framework import viewsets, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from django.contrib.auth.hashers import make_password, check_password
from django.db import IntegrityError
from .models import Users, Roles
from .serializers import UserSerializer, UserCreateSerializer, RoleSerializer
from .serializers import TeacherApplicationSerializer
from .models import TeacherApplication
from django.utils import timezone
from courses.models import Courses, CourseTeachers


class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet for User CRUD operations
    """
    queryset = Users.objects.all()
    serializer_class = UserSerializer
    
    def list(self, request):
        """List all users"""
        users = self.get_queryset()
        serializer = self.get_serializer(users, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new user"""
        serializer = UserCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def retrieve(self, request, pk=None):
        """Retrieve a specific user"""
        try:
            user = Users.objects.get(pk=pk)
            serializer = self.get_serializer(user)
            return Response(serializer.data)
        except Users.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def update(self, request, pk=None):
        """Update a user"""
        try:
            user = Users.objects.get(pk=pk)
            serializer = self.get_serializer(user, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Users.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    
    def destroy(self, request, pk=None):
        """Delete a user"""
        try:
            user = Users.objects.get(pk=pk)
            user.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Users.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class RoleViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Role CRUD operations
    """
    queryset = Roles.objects.all()
    serializer_class = RoleSerializer
    
    def list(self, request):
        """List all roles"""
        roles = self.get_queryset()
        serializer = self.get_serializer(roles, many=True)
        return Response(serializer.data)
    
    def create(self, request):
        """Create a new role"""
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@extend_schema(
    tags=['Authentication'],
    request={'application/json': {'type': 'object', 'properties': {
        'full_name': {'type': 'string'},
        'email': {'type': 'string'},
        'password': {'type': 'string'},
        'role_id': {'type': 'integer'}
    }}},
    responses={201: {'description': 'User registered successfully'}}
)
@api_view(['POST'])
def register_user(request):
    """Register a new user"""
    try:
        full_name = request.data.get('full_name')
        email = request.data.get('email')
        password = request.data.get('password')
        # Always assign the Student role on public registration to prevent new admins
        try:
            student_role = Roles.objects.get(role_name__iexact='student')
            role_id = student_role.role_id
        except Roles.DoesNotExist:
            # fallback to provided role_id or 3 if Roles table missing
            role_id = request.data.get('role_id', 3)
        
        if not full_name or not email or not password:
            return Response({'error': 'Full name, email, and password are required'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        # Check if user already exists
        if Users.objects.filter(email=email).exists():
            return Response({'error': 'Email already exists'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        # Create user (force student role)
        user = Users.objects.create(
            full_name=full_name,
            email=email,
            password_hash=make_password(password),
            role_id=role_id,
            status='active'
        )
        
        serializer = UserSerializer(user)
        return Response({
            'message': 'User registered successfully',
            'user': serializer.data
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@extend_schema(
    tags=['Authentication'],
    request={'application/json': {'type': 'object', 'properties': {
        'email': {'type': 'string'},
        'password': {'type': 'string'}
    }}},
    responses={200: {'description': 'Login successful'}}
)
@api_view(['POST'])
def login_user(request):
    """User login"""
    try:
        email = request.data.get('email')
        password = request.data.get('password')
        
        if not email or not password:
            return Response({'error': 'Email and password are required'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        # Find user
        try:
            user = Users.objects.get(email=email)
        except Users.DoesNotExist:
            return Response({'error': 'Invalid credentials'}, 
                          status=status.HTTP_401_UNAUTHORIZED)
        
        # Check password
        if not check_password(password, user.password_hash):
            return Response({'error': 'Invalid credentials'}, 
                          status=status.HTTP_401_UNAUTHORIZED)
        
        # Check if user is active
        if user.status != 'active':
            return Response({'error': 'Account is not active'}, 
                          status=status.HTTP_403_FORBIDDEN)
        
        serializer = UserSerializer(user)
        return Response({
            'message': 'Login successful',
            'user': serializer.data
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@extend_schema(
    tags=['Authentication'],
    responses={200: {'description': 'Logout successful'}}
)
@api_view(['POST'])
def logout_user(request):
    """User logout"""
    return Response({'message': 'Logout successful'}, status=status.HTTP_200_OK)


@api_view(['POST'])
def create_teacher_application(request):
    """Submit a teacher application"""
    try:
        data = request.data
        user_id = data.get('user_id')
        if not user_id:
            return Response({'error': 'user_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            user = Users.objects.get(pk=user_id)
        except Users.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        # create application
        app = TeacherApplication.objects.create(
            user=user,
            bio=data.get('bio', ''),
            qualifications=data.get('qualifications', ''),
            desired_courses=','.join(map(str, data.get('desired_courses', []) )) if data.get('desired_courses') else '',
            demo_links=data.get('demo_links', '')
        )
        # bind serializer model
        TeacherApplicationSerializer.Meta.model = TeacherApplication
        serializer = TeacherApplicationSerializer(app)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def list_teacher_applications(request):
    """List teacher applications (optional ?status=pending|approved|rejected)"""
    status_q = request.query_params.get('status')
    user_id_q = request.query_params.get('user_id')
    qs = TeacherApplication.objects.all().select_related('user', 'reviewer')
    if status_q:
        qs = qs.filter(status__iexact=status_q)
    if user_id_q:
        try:
            uid = int(user_id_q)
            qs = qs.filter(user__user_id=uid)
        except ValueError:
            pass
    TeacherApplicationSerializer.Meta.model = TeacherApplication
    serializer = TeacherApplicationSerializer(qs, many=True)
    return Response(serializer.data)


@api_view(['POST'])
def approve_teacher_application(request, app_id):
    """Approve an application: promote user to Teacher and assign desired courses"""
    try:
        try:
            app = TeacherApplication.objects.get(pk=app_id)
        except TeacherApplication.DoesNotExist:
            return Response({'error': 'Application not found'}, status=status.HTTP_404_NOT_FOUND)

        if app.status == 'approved':
            return Response({'message': 'Already approved'}, status=status.HTTP_200_OK)

        # set reviewer if provided
        reviewer_id = request.data.get('reviewer_id')
        reviewer = None
        if reviewer_id:
            try:
                reviewer = Users.objects.get(pk=reviewer_id)
            except Users.DoesNotExist:
                reviewer = None

        # set application as approved
        app.status = 'approved'
        app.reviewed_at = timezone.now()
        if reviewer:
            app.reviewer = reviewer
        app.save()

        # set user role to Teacher
        try:
            teacher_role = Roles.objects.get(role_name__iexact='teacher')
            app.user.role = teacher_role
            app.user.save()
        except Roles.DoesNotExist:
            pass

        # assign desired courses if any
        if app.desired_courses:
            ids = [int(x) for x in app.desired_courses.split(',') if x.strip().isdigit()]
            for cid in ids:
                try:
                    course = Courses.objects.get(pk=cid)
                    # create CourseTeachers if not exists
                    CourseTeachers.objects.get_or_create(course=course, teacher=app.user)
                except Courses.DoesNotExist:
                    continue

        TeacherApplicationSerializer.Meta.model = TeacherApplication
        serializer = TeacherApplicationSerializer(app)
        return Response(serializer.data)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
def reject_teacher_application(request, app_id):
    """Reject an application"""
    try:
        try:
            app = TeacherApplication.objects.get(pk=app_id)
        except TeacherApplication.DoesNotExist:
            return Response({'error': 'Application not found'}, status=status.HTTP_404_NOT_FOUND)

        app.status = 'rejected'
        app.reviewed_at = timezone.now()
        reviewer_id = request.data.get('reviewer_id')
        if reviewer_id:
            try:
                app.reviewer = Users.objects.get(pk=reviewer_id)
            except Users.DoesNotExist:
                pass
        app.save()
        TeacherApplicationSerializer.Meta.model = TeacherApplication
        serializer = TeacherApplicationSerializer(app)
        return Response(serializer.data)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
