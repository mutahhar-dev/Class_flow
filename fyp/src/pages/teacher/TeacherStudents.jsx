import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../utils/apiClient';

export default function TeacherStudents() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const assignments = await apiClient.getCourseTeachers({ teacher: user.user_id });
        const list = Array.isArray(assignments) ? assignments : assignments.results || assignments;
        const rows = [];
        for (const a of list) {
          const courseId = a.course;
          const detail = await apiClient.getCourseDetail(courseId).catch(() => null);
          const enrolls = await apiClient.getCourseEnrollments(courseId).catch(() => []);
          const enrollList = Array.isArray(enrolls) ? enrolls : enrolls.results || enrolls;
          enrollList.forEach((e) => {
            const studentObj = e.student || e.student_detail || e.student_info || {};
            rows.push({
              id: `${courseId}:${studentObj.user_id || studentObj.id || Math.random()}`,
              name: studentObj.full_name || studentObj.name || studentObj.email || 'Student',
              course: detail?.course_title || detail?.title || `Course ${courseId}`,
              overall: e.progress || e.progress_percent || 0,
              weakTopics: [],
              lastQuizScore: null,
            });
          });
        }
        setStudents(rows);
      } catch (err) {
        console.error('Failed to load teacher students', err);
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) {
    return <div className="muted">Loading students...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">Students & Weak Points</div>
          <div className="page-subtitle">
            View each student's high-level progress, weak topics, quiz and exam results.
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Class Overview</div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Overall</th>
              <th>Weak Points</th>
              <th>Last Quiz</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.course}</td>
                <td>{s.overall}%</td>
                <td>
                  <div className="pill-row">
                    {(s.weakTopics || []).map((w) => (
                      <span key={w} className="pill-small">
                        {w}
                      </span>
                    ))}
                  </div>
                </td>
                <td>{s.lastQuizScore ? `${s.lastQuizScore}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '1rem' }} className="card">
        <div className="card-header">
          <div className="card-title">Exam Results</div>
        </div>
        <p className="muted">Exam attempts and per-student statistics are available when the backend records attempts. This view shows live enrollments.</p>
      </div>
    </div>
  );
}


