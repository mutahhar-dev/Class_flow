import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../utils/apiClient';
import { useAuth } from '../../context/AuthContext';

export default function StudentCourses() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch student's enrolled courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError('');
        
        if (user?.user_id) {
          // Get enrollments for this student
          const enrollments = await apiClient.getStudentEnrollments(user.user_id);
          
          // Extract courses from enrollments
          const courseList = Array.isArray(enrollments.results)
            ? enrollments.results.map((e) => ({
                ...e.course,
                enrollment_id: e.course_student_id,
                progress: e.progress || e.progress_percent || 0,
              }))
            : Array.isArray(enrollments)
            ? enrollments.map((e) => ({
                ...e.course,
                enrollment_id: e.course_student_id,
                progress: e.progress || e.progress_percent || 0,
              }))
            : [];
          
          setCourses(courseList);
        }
      } catch (err) {
        console.error('Failed to fetch courses:', err);
        // Fallback: show empty state instead of error for demo
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [user]);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="page-title-block">
            <div className="page-title">My Courses</div>
            <div className="page-subtitle">Loading your enrolled courses...</div>
          </div>
        </div>
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
          Loading courses...
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">My Courses</div>
          <div className="page-subtitle">
            Browse lectures, AI summaries, teacher notes, quizzes and exams.
          </div>
        </div>
      </div>

      {error && (
        <div style={{
          padding: '1rem',
          background: '#fee2e2',
          border: '1px solid #fca5a5',
          borderRadius: '8px',
          marginBottom: '1rem',
          color: '#991b1b',
          fontSize: '0.875rem'
        }}>
          {error}
        </div>
      )}

      {courses.length === 0 ? (
        <div style={{
          padding: '2rem',
          textAlign: 'center',
          background: '#f1f5f9',
          borderRadius: '12px',
          color: '#64748b'
        }}>
          <div style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>
            No courses enrolled yet
          </div>
          <div style={{ fontSize: '0.875rem' }}>
            Contact your administrator to enroll in courses.
          </div>
        </div>
      ) : (
        <div className="grid grid-3">
          {courses.map((course) => (
            <div key={course.course_id} className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">{course.course_title}</div>
                  <div className="card-subtitle">
                    {course.domain_name || 'General'} • {course.level || "O' Levels"}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="pill-small">
                    Progress <span className="highlight">{course.progress}%</span>
                  </div>
                  <div className="muted">
                    {course.chapters_count || 0} chapters
                  </div>
                </div>
              </div>
              <div className="progress-track" style={{ marginBottom: '0.4rem' }}>
                <div
                  className="progress-bar"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
              <div style={{ marginTop: '0.7rem', display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate(`/student/courses/${course.course_id}`)}
                >
                  Open course
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


