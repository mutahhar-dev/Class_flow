# 🚀 ClassFlow - Quick Start Guide

## Prerequisites
- Python 3.8+ installed
- Node.js 16+ installed
- MySQL/MariaDB running

## Step 1: Start Backend (Django)

Open PowerShell Terminal 1:

```powershell
# Navigate to backend
cd backend

# Activate virtual environment
.\.venv\Scripts\activate

# Install dependencies (first time only)
pip install -r requirements.txt

# Run migrations (first time only)
python manage.py migrate

# Create test data (first time only)
python manage.py shell < create_test_data.py

# Start Django server
python manage.py runserver
```

**Backend running at:** http://localhost:8000  
**API Docs:** http://localhost:8000/api/docs/

---

## Step 2: Start Frontend (React)

Open PowerShell Terminal 2:

```powershell
# Navigate to frontend
cd fyp

# Install dependencies (first time only)
npm install

# Start Vite dev server
npm run dev
```

**Frontend running at:** http://localhost:5173

---

## Step 3: Test the App

1. Open browser: http://localhost:5173
2. Click **"Student Login"**
3. Login with:
   - **Email:** ali@test.com
   - **Password:** password123
4. Explore your dashboard!

---

## 🔐 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| **Student** | ali@test.com | password123 |
| **Teacher** | ahmed@test.com | teacher123 |
| **Admin** | admin@test.com | admin123 |

---

## ✅ What's Integrated

- ✅ User Authentication (Login/Logout)
- ✅ Protected Routes
- ✅ Student Dashboard
- ✅ Course Enrollment Display
- ✅ API Client Layer
- ✅ Auth Context
- ✅ All Backend APIs Ready

---

## 📝 Next Features to Integrate

- Course Detail Page with Topics/Videos
- Quiz System (Take Quiz, View Results)
- Student Notes (CRUD)
- Progress Tracking
- Weak Topic Detection
- Teacher Dashboards
- Admin Management

---

## 🐛 Troubleshooting

**Backend not starting?**
- Check database connection in `.env` file
- Ensure MySQL/MariaDB is running

**Frontend shows "Network Error"?**
- Verify backend is running on port 8000
- Check browser console for CORS errors

**Can't login?**
- Run `python manage.py shell < create_test_data.py` again
- Clear browser localStorage and try again

---

## 📚 Documentation

- Full Integration Guide: `INTEGRATION_GUIDE.md`
- Backend README: `backend/README.md`
- API Documentation: http://localhost:8000/api/docs/

---

**Status:** Core auth & course listing fully functional! 🎉
