# ClassFlow - Full Stack Integration Guide

## 🚀 QUICK START

### Backend (Django) - Terminal 1

```powershell
cd backend

# Activate virtual environment
.\.venv\Scripts\activate

# Install/update dependencies
pip install -r requirements.txt

# Run migrations (if needed)
python manage.py makemigrations
python manage.py migrate

# Create a superuser (for admin access)
python manage.py createsuperuser

# Start Django server
python manage.py runserver
```

**Backend will run on:** http://localhost:8000

**API Documentation:** http://localhost:8000/api/docs/

---

### Frontend (React + Vite) - Terminal 2

```powershell
cd fyp

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

**Frontend will run on:** http://localhost:5173

---

## 🔧 TESTING THE INTEGRATION

### 1. **Create Test Data (Backend)**

Open Django Admin at http://localhost:8000/admin

Or use Django shell:

```powershell
cd backend
python manage.py shell
```

```python
from authentication.models import Users, Roles
from courses.models import Courses, CourseDomains, Chapters
from content.models import Topics

# Create roles
student_role, _ = Roles.objects.get_or_create(role_name='Student')
teacher_role, _ = Roles.objects.get_or_create(role_name='Teacher')
admin_role, _ = Roles.objects.get_or_create(role_name='Admin')

# Create a test student user
from django.contrib.auth.hashers import make_password
student = Users.objects.create(
    full_name='Ali Khan',
    email='ali@test.com',
    password_hash=make_password('password123'),
    role=student_role,
    status='active'
)

# Create a course domain
physics_domain, _ = CourseDomains.objects.get_or_create(domain_name='Physics')

# Create a course
course = Courses.objects.create(
    course_title='Physics 5090 – Waves & Optics',
    description='Complete course for Cambridge O-Level Physics',
    domain=physics_domain
)

# Create chapters
chapter1 = Chapters.objects.create(
    course=course,
    chapter_title='Chapter 1: Introduction to Waves',
    chapter_order=1
)

# Create topics
topic1 = Topics.objects.create(
    chapter=chapter1,
    topic_title='Wave Properties',
    topic_order=1
)

# Enroll student in course
from enrollments.models import CourseStudents
enrollment = CourseStudents.objects.create(
    course=course,
    student=student
)

print("Test data created successfully!")
print(f"Student Email: ali@test.com")
print(f"Password: password123")
```

---

### 2. **Test Authentication Flow**

1. Open http://localhost:5173 in your browser
2. Click "Student Login"
3. Enter credentials:
   - **Email:** ali@test.com
   - **Password:** password123
4. You should be redirected to Student Home dashboard

---

### 3. **Test API Endpoints**

#### Using Swagger UI (Recommended)
Visit: http://localhost:8000/api/docs/

#### Using cURL

**Login:**
```powershell
curl -X POST http://localhost:8000/api/auth/login/ `
  -H "Content-Type: application/json" `
  -d '{"email": "ali@test.com", "password": "password123"}'
```

**Get Courses:**
```powershell
curl http://localhost:8000/api/courses/list/
```

**Get Student Enrollments:**
```powershell
curl "http://localhost:8000/api/enrollments/?student=1"
```

---

## 📊 INTEGRATED FEATURES

### ✅ Completed & Working

| Feature | Frontend | Backend | Status |
|---------|----------|---------|--------|
| **Authentication** | StudentLogin | /api/auth/login/ | ✅ Integrated |
| **User Context** | AuthProvider | Users model | ✅ Integrated |
| **Protected Routes** | PrivateRoute | Session Auth | ✅ Integrated |
| **Student Courses** | StudentCourses | /api/enrollments/ | ✅ Integrated |
| **Course List** | API fetch | GET /api/courses/list/ | ✅ Integrated |
| **Course Detail** | StudentCourseDetail | GET /api/courses/list/{id}/ | ✅ Ready |
| **API Client** | apiClient.js | All endpoints | ✅ Complete |

### 🔄 Ready for Next Phase

| Feature | Notes |
|---------|-------|
| **Topics & Videos** | Backend ViewSets complete, need frontend wiring |
| **Quizzes** | Full CRUD ready, need StudentCourseDetail integration |
| **Student Notes** | Backend ready, PersonalNotesTab needs API calls |
| **AI Summaries** | TopicSummaries model ready, needs AI generation logic |
| **Progress Tracking** | Needs QuizAttempts calculation algorithm |

---

## 🛠️ TROUBLESHOOTING

### Backend Issues

**Error: "No module named 'rest_framework'"**
```powershell
pip install djangorestframework
```

**Error: "Database connection failed"**
- Check `.env` file has correct database credentials
- Ensure MySQL/MariaDB is running

**Error: "CORS blocked"**
- Verify `CORS_ALLOWED_ORIGINS` includes `http://localhost:5173` in settings.py

### Frontend Issues

**Error: "Cannot find module"**
```powershell
npm install
```

**Error: "Network Error"**
- Ensure Django backend is running on http://localhost:8000
- Check browser console for CORS errors

**Error: "User not authenticated"**
- Clear localStorage: `localStorage.clear()` in browser console
- Try logging in again

---

## 📁 KEY FILES CREATED

### Frontend
- `fyp/src/utils/apiClient.js` - Comprehensive API client
- `fyp/src/context/AuthContext.jsx` - Authentication context
- `fyp/src/components/PrivateRoute.jsx` - Protected route wrapper
- `fyp/src/App.jsx` - Updated with Auth Provider
- `fyp/src/pages/student/StudentLogin.jsx` - Real API integration
- `fyp/src/pages/student/StudentCourses.jsx` - Real API integration
- `fyp/src/pages/student/StudentHome.jsx` - Partial API integration

### Backend (Already Complete)
- All models in respective apps
- All serializers
- All ViewSets
- All URL configurations
- Authentication views with password hashing

---

## 🎯 NEXT STEPS

1. **Complete StudentCourseDetail Integration**
   - Wire Lectures tab to Topics/Videos API
   - Integrate Quiz tab with Quizzes API
   - Connect Notes tabs to StudentNotes API

2. **Implement Quiz Attempt Flow**
   - Create quiz submission logic
   - Calculate scores
   - Store attempt details

3. **Add Weak Topic Detection**
   - Analyze quiz performance
   - Identify low-scoring topics
   - Display recommendations

4. **Teacher & Admin Dashboards**
   - Wire Teacher pages to APIs
   - Wire Admin CRUD operations

5. **Polish & Error Handling**
   - Add loading spinners
   - Improve error messages
   - Add success notifications

---

## 🔐 Test Credentials

After running the test data script:

**Student:**
- Email: ali@test.com
- Password: password123

**Admin (if created via createsuperuser):**
- Username: (your choice)
- Password: (your choice)

---

## 📞 API Endpoints Summary

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/login/` | POST | User login |
| `/api/auth/register/` | POST | User registration |
| `/api/auth/users/` | GET | List all users |
| `/api/courses/list/` | GET | List all courses |
| `/api/courses/list/{id}/` | GET | Course detail with chapters |
| `/api/enrollments/` | GET/POST | Student enrollments |
| `/api/content/topics/` | GET/POST | Topics |
| `/api/content/videos/` | GET/POST | Topic videos |
| `/api/content/summaries/` | GET/POST | AI summaries |
| `/api/content/notes/` | GET/POST | Student notes |
| `/api/quizzes/` | GET/POST | Quizzes |
| `/api/quizzes/{id}/` | GET | Quiz with questions |
| `/api/quizzes/attempts/` | POST | Submit quiz attempt |

---

## ✅ Integration Checklist

- [x] API Client created
- [x] Auth Context implemented
- [x] Protected routes added
- [x] Student Login integrated
- [x] Student Courses integrated
- [x] CORS configured
- [ ] Course Detail integrated
- [ ] Quiz system integrated
- [ ] Notes system integrated
- [ ] Progress tracking integrated
- [ ] Teacher pages integrated
- [ ] Admin pages integrated

---

**Current Status:** Core authentication and course listing fully functional. Ready for detailed feature integration.
