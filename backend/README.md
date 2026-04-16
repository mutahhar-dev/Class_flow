# AI Based Education System - Django REST API

A RESTful API backend for an AI-based education system built with Django and Django REST Framework.

## Features

- **Django 4.2.17 LTS** - Stable long-term support version
- **Django REST Framework 3.15.2** - Powerful API development
- **drf-spectacular 0.28.0** - OpenAPI 3.0 schema generation with Swagger UI
- **MySQL/MariaDB** - Database (tested with MariaDB 10.4.32)
- **CORS support** - Frontend integration ready
- **Modular architecture** - Organized by domain (authentication, courses, quizzes, etc.)
- **Full CRUD operations** - Complete create, read, update, delete for all entities

## Python Version Requirements

- **Python 3.8+** (Tested with Python 3.13.3)
- Django 4.2.17 LTS supports Python 3.8, 3.9, 3.10, 3.11, and 3.12+

## Project Structure

```
AI based Education System/
├── .github/
│   └── copilot-instructions.md
├── .venv/                  # Virtual environment
├── api/                    # Main API app
│   ├── migrations/
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── urls.py
│   └── views.py
├── config/                 # Project configuration
│   ├── __init__.py
│   ├── asgi.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── manage.py
├── requirements.txt
└── README.md
```

## Setup Instructions

### Prerequisites

- **Python 3.8 or higher** (tested with Python 3.13.3)
- **pip** (Python package manager)
- **MySQL/MariaDB 10.4+** (tested with MariaDB 10.4.32)

### Installation

1. Clone the repository or navigate to the project directory:
```bash
cd "d:\Software Development\AI based Education System"
```

2. Create and activate a virtual environment (already configured):
```bash
# Virtual environment is already created at .venv/
# Activate it:
.venv\Scripts\activate  # On Windows
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure environment variables:
Create a `.env` file in the project root with:
```env
DB_NAME=ai_education_db
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
```

5. Run migrations (if using new database):
```bash
python manage.py migrate
```

Note: This project uses `managed=False` models to work with an existing database. If you're starting fresh, you may need to create tables manually or adjust model settings.

6. Create a superuser (optional, for admin access):
```bash
python manage.py createsuperuser
```

7. Start the development server:
```bash
python manage.py runserver
```

The API will be available at `http://127.0.0.1:8000/`

### API Documentation

- **Swagger UI**: `http://127.0.0.1:8000/api/docs/`
- **ReDoc**: `http://127.0.0.1:8000/api/redoc/`
- **OpenAPI Schema**: `http://127.0.0.1:8000/api/schema/`

## API Endpoints

### Authentication (`/api/auth/`)

**Auth Actions:**
- `POST /api/auth/register/` - Register new user
  ```json
  {
    "full_name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword",
    "role_id": 3
  }
  ```
- `POST /api/auth/login/` - User login
  ```json
  {
    "email": "john@example.com",
    "password": "securepassword"
  }
  ```
- `POST /api/auth/logout/` - User logout

**Users:**
- `GET /api/auth/users/` - List all users
- `POST /api/auth/users/` - Create new user
- `GET /api/auth/users/{id}/` - Get user details
- `PUT/PATCH /api/auth/users/{id}/` - Update user
- `DELETE /api/auth/users/{id}/` - Delete user

**Roles:**
- `GET /api/auth/roles/` - List all roles
- `POST /api/auth/roles/` - Create new role
- `GET /api/auth/roles/{id}/` - Get role details
- `PUT/PATCH /api/auth/roles/{id}/` - Update role
- `DELETE /api/auth/roles/{id}/` - Delete role

### Courses (`/api/courses/`)
- **Courses**
  - `GET /api/courses/` - List all courses
  - `POST /api/courses/` - Create course
  - `GET /api/courses/{id}/` - Get course with chapters
  - `PUT/PATCH /api/courses/{id}/` - Update course
  - `DELETE /api/courses/{id}/` - Delete course
- **Domains**
  - `GET /api/courses/domains/` - List course domains
  - `POST /api/courses/domains/` - Create domain
- **Chapters**
  - `GET /api/courses/chapters/` - List chapters
  - `POST /api/courses/chapters/` - Create chapter
  - `PUT/PATCH /api/courses/chapters/{id}/` - Update chapter
  - `DELETE /api/courses/chapters/{id}/` - Delete chapter

### Quizzes (`/api/quizzes/`)
- **Quizzes**
  - `GET /api/quizzes/` - List all quizzes
  - `POST /api/quizzes/` - Create quiz
  - `GET /api/quizzes/{id}/` - Get quiz with questions
  - `PUT/PATCH /api/quizzes/{id}/` - Update quiz
  - `DELETE /api/quizzes/{id}/` - Delete quiz
- **Questions**
  - `GET /api/quizzes/questions/` - List questions
  - `POST /api/quizzes/questions/` - Create question
- **Options**
  - `GET /api/quizzes/options/` - List options
  - `POST /api/quizzes/options/` - Create option
- **Attempts**
  - `GET /api/quizzes/attempts/` - List quiz attempts
  - `POST /api/quizzes/attempts/` - Submit quiz attempt
  - `GET /api/quizzes/attempts/{id}/` - Get attempt details

### Enrollments (`/api/enrollments/`)
- `GET /api/enrollments/` - List all enrollments
- `POST /api/enrollments/` - Enroll student in course
- `GET /api/enrollments/{id}/` - Get enrollment details
- `PUT/PATCH /api/enrollments/{id}/` - Update enrollment
- `DELETE /api/enrollments/{id}/` - Remove enrollment
- `GET /api/enrollments/by_student/?student_id={id}` - Student's enrollments
- `GET /api/enrollments/by_course/?course_id={id}` - Course enrollments

### Content (`/api/content/`)
- **Topics**
  - `GET /api/content/topics/` - List all topics
  - `POST /api/content/topics/` - Create topic
  - `GET /api/content/topics/{id}/` - Get topic with videos/summaries
  - `PUT/PATCH /api/content/topics/{id}/` - Update topic
  - `DELETE /api/content/topics/{id}/` - Delete topic
- **Videos**
  - `GET /api/content/videos/` - List topic videos
  - `POST /api/content/videos/` - Upload topic video
- **Summaries**
  - `GET /api/content/summaries/` - List topic summaries
  - `POST /api/content/summaries/` - Create summary
- **Notes**
  - `GET /api/content/notes/` - List student notes
  - `POST /api/content/notes/` - Create note

### Student Progress (`/api/progress/`)
- `GET /api/progress/` - List all progress records
- `POST /api/progress/` - Create progress record
- `GET /api/progress/{id}/` - Get progress details
- `PUT/PATCH /api/progress/{id}/` - Update progress
- `DELETE /api/progress/{id}/` - Delete progress
- `GET /api/progress/by_student/?student_id={id}` - Student progress
- `GET /api/progress/by_topic/?topic_id={id}` - Topic progress

### Student Submissions (`/api/submissions/`)
- `GET /api/submissions/` - List all quiz submissions
- `POST /api/submissions/` - Submit quiz answer
- `GET /api/submissions/{id}/` - Get submission details
- `PUT/PATCH /api/submissions/{id}/` - Update submission
- `DELETE /api/submissions/{id}/` - Delete submission

## Configuration

### Settings

Key settings can be found in `config/settings.py`:

- **Database**: MySQL (configure via .env file)
- **CORS**: Configured for localhost:3000 (modify in settings.py)
- **REST Framework**: Pagination set to 10 items per page
- **Debug Mode**: Enabled (disable for production)

### Environment Variables

Copy `.env.example` to `.env` and configure your MySQL database:

```env
DB_NAME=ai_education_db
DB_USER=root
DB_PASSWORD=your_password_here
DB_HOST=localhost
DB_PORT=3306

SECRET_KEY=your-secret-key-here
DEBUG=True
```

**Note**: Make sure to create the MySQL database before running migrations:
```sql
CREATE DATABASE ai_education_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Development

### Running Tests

```bash
python manage.py test
```

### Creating Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### Creating a New App

```bash
python manage.py startapp app_name
```

Remember to add the new app to `INSTALLED_APPS` in `config/settings.py`.

## Next Steps

1. Define your models in `api/models.py`
2. Create serializers in `api/serializers.py`
3. Add viewsets and views in `api/views.py`
4. Configure URL patterns in `api/urls.py`
5. Add authentication (JWT, OAuth, etc.)
6. Implement business logic
7. Write tests

## Common Commands

```bash
# Run development server
python manage.py runserver

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run tests
python manage.py test

# Collect static files
python manage.py collectstatic
```

## Contributing

1. Create a new branch for your feature
2. Make your changes
3. Write/update tests
4. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For questions or issues, please open an issue in the repository.
