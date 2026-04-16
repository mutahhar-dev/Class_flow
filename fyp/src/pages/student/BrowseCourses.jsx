import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../utils/apiClient';
import { useAuth } from '../../context/AuthContext';
import PaymentModal from '../../components/PaymentModal';

export default function BrowseCourses() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await apiClient.getCourses();
        const list = Array.isArray(data) ? data : data.results || [];
        setCourses(list);
      } catch (err) {
        console.error('Failed to load courses', err);
        setError('Failed to load courses');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const openRegister = (course) => {
    if (!user?.user_id) {
      navigate('/student/login');
      return;
    }
    setSelectedCourse(course);
    setModalOpen(true);
  };

  const handleConfirmPayment = async () => {
    if (!selectedCourse || !user?.user_id) return;
    try {
      await apiClient.enrollStudentInCourse(user.user_id, selectedCourse.course_id);
      setModalOpen(false);
      setSelectedCourse(null);
      // Navigate to student courses so the dashboard refreshes
      navigate('/student/courses');
    } catch (err) {
      console.error('Enrollment failed', err);
      alert(err.message || 'Enrollment failed');
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading courses...</div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">Browse Courses</div>
          <div className="page-subtitle">Explore available courses and register.</div>
        </div>
      </div>

      {error && (
        <div style={{ color: '#b91c1c', padding: '0.75rem' }}>{error}</div>
      )}

      {courses.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
          No courses available.
        </div>
      ) : (
        <div className="grid grid-3">
          {courses.map((course) => (
            <div key={course.course_id} className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">{course.course_title}</div>
                    <div className="card-subtitle">{course.domain_name || 'General'}</div>
                    <div className="muted" style={{ marginTop: '0.25rem', fontSize: '0.85rem' }}>
                      {course.teachers && course.teachers.length > 0
                        ? course.teachers.map(t => t.teacher_name).join(', ')
                        : 'Staff'}
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="muted">{course.chapters_count || 0} chapters</div>
                </div>
              </div>
              <div style={{ marginTop: '0.6rem', minHeight: '48px' }}>
                {course.description || 'No description available.'}
              </div>
              <div style={{ marginTop: '0.8rem', display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate(`/student/courses/${course.course_id}`)}
                >
                  View
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => openRegister(course)}
                >
                  Register now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <PaymentModal
        open={modalOpen}
        course={selectedCourse}
        onClose={() => { setModalOpen(false); setSelectedCourse(null); }}
        onConfirm={handleConfirmPayment}
      />
    </div>
  );
}
