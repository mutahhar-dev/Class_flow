/**
 * API Client for ClassFlow Backend Integration
 * Handles all HTTP requests to Django REST API
 */

const API_BASE_URL = 'http://localhost:8000/api';

class APIClient {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('authToken');
  }

  /**
   * Set authentication token
   */
  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }
  }

  /**
   * Get authorization headers
   */
  getHeaders(isFormData = false) {
    const headers = {};
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  /**
   * Handle API response
   */
  async handleResponse(response) {
    if (!response.ok) {
      // try to extract JSON error details, fall back to status text
      const errBody = await response.text().catch(() => response.statusText);
      let parsed = null;
      try {
        parsed = JSON.parse(errBody);
      } catch (e) {
        parsed = errBody;
      }
      const message = (parsed && typeof parsed === 'object') ? JSON.stringify(parsed) : String(parsed || response.statusText);
      throw new Error(`${response.status} ${response.statusText}: ${message}`);
    }
    return response.json();
  }

  /**
   * Make HTTP request
   */
  async request(endpoint, method = 'GET', body = null, isFormData = false) {
    const url = `${this.baseURL}${endpoint}`;
    const options = {
      method,
      headers: this.getHeaders(isFormData),
    };

    if (body) {
      options.body = isFormData ? body : JSON.stringify(body);
    }

    const response = await fetch(url, options);
    return this.handleResponse(response);
  }

  // ==================== AUTHENTICATION ====================

  /**
   * Register a new user
   */
  async register(fullName, email, password, roleId = 3) {
    return this.request('/auth/register/', 'POST', {
      full_name: fullName,
      email,
      password,
      role_id: roleId,
    });
  }

  /**
   * Login user
   */
  async login(email, password) {
    const response = await this.request('/auth/login/', 'POST', {
      email,
      password,
    });
    // Store token if returned (adjust based on your backend response structure)
    if (response.token) {
      this.setToken(response.token);
    }
    return response;
  }

  /**
   * Logout user
   */
  async logout() {
    this.setToken(null);
    return this.request('/auth/logout/', 'POST');
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(userId) {
    return this.request(`/auth/users/${userId}/`, 'GET');
  }

  // ==================== COURSES ====================

  /**
   * Get all courses
   */
  async getCourses(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/courses/list/?${queryString}`, 'GET');
  }

  /**
   * Get course by ID with chapters
   */
  async getCourseDetail(courseId) {
    return this.request(`/courses/list/${courseId}/`, 'GET');
  }

  /**
   * Create new course (Admin)
   */
  async createCourse(courseData) {
    return this.request('/courses/list/', 'POST', courseData);
  }

  /**
   * Update course (Admin)
   */
  async updateCourse(courseId, courseData) {
    return this.request(`/courses/list/${courseId}/`, 'PUT', courseData);
  }

  /**
   * Delete course (Admin)
   */
  async deleteCourse(courseId) {
    return this.request(`/courses/list/${courseId}/`, 'DELETE');
  }

  // ==================== CHAPTERS ====================

  /**
   * Get all chapters
   */
  async getChapters(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/courses/chapters/?${queryString}`, 'GET');
  }

  /**
   * Get chapter by ID
   */
  async getChapterDetail(chapterId) {
    return this.request(`/courses/chapters/${chapterId}/`, 'GET');
  }

  // ==================== CONTENT (Topics, Videos, Summaries) ====================

  /**
   * Get all topics
   */
  async getTopics(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/content/topics/?${queryString}`, 'GET');
  }

  /**
   * Get topic by ID with videos and summaries
   */
  async getTopicDetail(topicId) {
    return this.request(`/content/topics/${topicId}/`, 'GET');
  }

  /**
   * Create topic
   */
  async createTopic(topicData) {
    return this.request('/content/topics/', 'POST', topicData);
  }

  /**
   * Get topic videos
   */
  async getTopicVideos(topicId) {
    return this.request(`/content/videos/?topic=${topicId}`, 'GET');
  }

  /**
   * Create topic video
   */
  async createTopicVideo(videoData) {
    return this.request('/content/videos/', 'POST', videoData);
  }

  /**
   * Get topic summaries
   */
  async getTopicSummaries(topicId) {
    return this.request(`/content/summaries/?topic=${topicId}`, 'GET');
  }

  /**
   * Create topic summary
   */
  async createTopicSummary(summaryData) {
    return this.request('/content/summaries/', 'POST', summaryData);
  }

  // ==================== STUDENT NOTES ====================

  /**
   * Get student notes for a topic
   */
  async getStudentNotes(studentId, topicId) {
    return this.request(`/content/notes/?student=${studentId}&topic=${topicId}`, 'GET');
  }

  /**
   * Create student note
   */
  async createStudentNote(noteData) {
    return this.request('/content/notes/', 'POST', noteData);
  }

  /**
   * Update student note
   */
  async updateStudentNote(noteId, noteData) {
    return this.request(`/content/notes/${noteId}/`, 'PUT', noteData);
  }

  /**
   * Delete student note
   */
  async deleteStudentNote(noteId) {
    return this.request(`/content/notes/${noteId}/`, 'DELETE');
  }

  // ==================== ENROLLMENTS ====================

  /**
   * Get enrollments for a student
   */
  async getStudentEnrollments(studentId) {
    return this.request(`/enrollments/?student=${studentId}`, 'GET');
  }

  /**
   * Get enrollments for a course
   */
  async getCourseEnrollments(courseId) {
    return this.request(`/enrollments/?course=${courseId}`, 'GET');
  }

  /**
   * Enroll student in course
   */
  async enrollStudentInCourse(studentId, courseId) {
    return this.request('/enrollments/', 'POST', {
      student: studentId,
      course: courseId,
    });
  }

  /**
   * Get enrollment by ID
   */
  async getEnrollmentDetail(enrollmentId) {
    return this.request(`/enrollments/${enrollmentId}/`, 'GET');
  }

  // ==================== QUIZZES ====================

  /**
   * Get all quizzes
   */
  async getQuizzes(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/quizzes/?${queryString}`, 'GET');
  }

  /**
   * Get quiz by ID with questions and options
   */
  async getQuizDetail(quizId) {
    return this.request(`/quizzes/${quizId}/`, 'GET');
  }

  /**
   * Create quiz
   */
  async createQuiz(quizData) {
    return this.request('/quizzes/', 'POST', quizData);
  }

  /**
   * Get quiz questions
   */
  async getQuizQuestions(quizId) {
    return this.request(`/quizzes/questions/?quiz=${quizId}`, 'GET');
  }

  /**
   * Create quiz question
   */
  async createQuizQuestion(questionData) {
    return this.request('/quizzes/questions/', 'POST', questionData);
  }

  /**
   * Create quiz option
   */
  async createQuizOption(optionData) {
    return this.request('/quizzes/options/', 'POST', optionData);
  }

  // ==================== QUIZ ATTEMPTS ====================

  /**
   * Get quiz attempts
   */
  async getQuizAttempts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/quizzes/attempts/?${queryString}`, 'GET');
  }

  /**
   * Get quiz attempt by ID with details
   */
  async getQuizAttemptDetail(attemptId) {
    return this.request(`/quizzes/attempts/${attemptId}/`, 'GET');
  }

  /**
   * Create quiz attempt (submit quiz)
   */
  async submitQuizAttempt(attemptData) {
    return this.request('/quizzes/attempts/', 'POST', attemptData);
  }

  // ==================== PROGRESS ====================

  /**
   * Get student progress
   */
  async getStudentProgress(studentId) {
    return this.request(`/progress/?student=${studentId}`, 'GET');
  }

  /**
   * Get weak topics for student
   */
  async getWeakTopics(studentId) {
    return this.request(`/progress/weak-topics/?student=${studentId}`, 'GET');
  }

  // ==================== UTILITY ====================

  /**
   * Get platform statistics (Admin)
   */
  async getPlatformStats() {
    return this.request('/stats/', 'GET');
  }

  // ==================== ADMIN / USERS / TEACHERS ====================

  /**
   * Get users (optionally filtered by role)
   */
  async getUsers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/auth/users/?${queryString}`, 'GET');
  }

  async createUser(userData) {
    return this.request('/auth/users/', 'POST', userData);
  }

  async updateUser(userId, userData) {
    return this.request(`/auth/users/${userId}/`, 'PUT', userData);
  }

  async deleteUser(userId) {
    return this.request(`/auth/users/${userId}/`, 'DELETE');
  }

  // ==================== TEACHER APPLICATIONS ====================

  async getTeacherApplications(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/auth/teacher_applications/?${queryString}`, 'GET');
  }

  async createTeacherApplication(appData) {
    return this.request('/auth/teacher_applications/create/', 'POST', appData);
  }

  async approveTeacherApplication(appId, reviewerId = null) {
    return this.request(`/auth/teacher_applications/${appId}/approve/`, 'POST', { reviewer_id: reviewerId });
  }

  async rejectTeacherApplication(appId, reviewerId = null) {
    return this.request(`/auth/teacher_applications/${appId}/reject/`, 'POST', { reviewer_id: reviewerId });
  }

  // ==================== COURSE TEACHER ASSIGNMENTS ====================

  async getCourseTeachers(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/courses/teachers/?${queryString}`, 'GET');
  }

  async assignTeacherToCourse(courseId, teacherId) {
    return this.request('/courses/teachers/', 'POST', {
      course: courseId,
      teacher: teacherId,
    });
  }

  async removeTeacherAssignment(assignmentId) {
    return this.request(`/courses/teachers/${assignmentId}/`, 'DELETE');
  }
}

export const apiClient = new APIClient();
