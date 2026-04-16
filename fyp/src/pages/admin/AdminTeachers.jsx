import React, { useEffect, useState } from 'react';
import { apiClient } from '../../utils/apiClient';
import { useAuth } from '../../context/AuthContext';

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState([]);
  const [appsLoading, setAppsLoading] = useState(true);
  const { user: currentUser } = useAuth();

  // load pending applications
  async function loadApps() {
    setAppsLoading(true);
    try {
      const data = await apiClient.getTeacherApplications({ status: 'pending', _: Date.now() });
      const list = Array.isArray(data) ? data : data.results || data || [];
      setApps(list);
    } catch (e) {
      console.error('Failed to load applications', e);
      setApps([]);
    } finally {
      setAppsLoading(false);
    }
  }

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const users = await apiClient.getUsers({ role: 2, _: Date.now() });
        const list = Array.isArray(users) ? users : users.results || users || [];
        // also load course-teacher assignments to attach assigned courses to each teacher
        let assignMap = {};
        try {
          const assignments = await apiClient.getCourseTeachers();
          const assignList = Array.isArray(assignments) ? assignments : assignments.results || assignments || [];
          assignList.forEach(a => {
            const tid = a.teacher || a.teacher_id || null;
            if (!tid) return;
            if (!assignMap[tid]) assignMap[tid] = [];
            assignMap[tid].push(a.course_title || a.course_title || (a.course && a.course.course_title) || '');
          });
        } catch (e) {
          console.warn('failed to load course-teacher assignments', e);
        }
        // ensure only teacher-role users are shown and attach their courses
        const teachersOnly = list
          .filter(u => (u.role_name || '').toString().toLowerCase() === 'teacher' || u.role === 2 || u.role_id === 2)
          .map(u => ({ ...u, courses: assignMap[u.user_id] || [] }));
        setTeachers(teachersOnly);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
    // load pending applications as well
    loadApps();
  }, []);

  

  // (Add teacher feature removed — teachers are managed via teacher applications and admin assignments)

  const handleApproveApp = async (id) => {
    try {
      await apiClient.approveTeacherApplication(id, currentUser?.user_id || null);
      await loadApps();
      // refresh teachers list to reflect newly approved teacher
      const users = await apiClient.getUsers({ role: 2, _: Date.now() });
      const list = Array.isArray(users) ? users : users.results || users || [];
      setTeachers(list.filter(u => (u.role_name || '').toString().toLowerCase() === 'teacher' || u.role === 2 || u.role_id === 2));
    } catch (e) { alert(e.message || 'Approve failed'); }
  };

  const handleRejectApp = async (id) => {
    try {
      await apiClient.rejectTeacherApplication(id, currentUser?.user_id || null);
      await loadApps();
    } catch (e) { alert(e.message || 'Reject failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">Teachers</div>
          <div className="page-subtitle">Add teachers, assign courses and remove teachers when needed.</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Existing Teachers</div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Course</th>
              <th>Rating</th>
              <th>Review</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}>Loading…</td></tr>
            ) : (
              teachers.map(t => (
                <tr key={t.user_id}>
                  <td>{t.full_name}</td>
                  <td>{t.email}</td>
                  <td>{(t.course || t.course_title || (t.courses && t.courses.length > 0 ? t.courses.join(', ') : '-') || '-')}</td>
                  <td>{t.rating ?? t.avg_rating ?? '-'}</td>
                  <td>{t.review ?? t.reviews_count ?? '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '1rem' }} className="card">
        <div className="card-header">
          <div className="card-title">Pending Applications</div>
        </div>
        <div style={{ padding: '1rem' }}>
          {appsLoading ? (
            <div>Loading…</div>
          ) : apps.length === 0 ? (
            <div className="muted">No pending applications</div>
          ) : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {apps.map(a => (
                <div key={a.application_id} style={{ border: '1px solid #e5e7eb', padding: '0.75rem', borderRadius: 6 }}>
                  <div style={{ fontWeight: 700 }}>{a.user?.full_name} — {a.user?.email}</div>
                  <div className="muted">Submitted: {new Date(a.submitted_at).toLocaleString()}</div>
                  <div style={{ marginTop: '0.5rem' }}><strong>Bio:</strong> {a.bio}</div>
                  <div style={{ marginTop: '0.25rem' }}><strong>Qualifications:</strong> {a.qualifications}</div>
                  <div style={{ marginTop: '0.25rem' }}><strong>Demo links:</strong> {a.demo_links}</div>
                  <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-success" onClick={() => handleApproveApp(a.application_id)}>Approve</button>
                    <button className="btn btn-secondary" onClick={() => handleRejectApp(a.application_id)}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Teacher removed — teachers are managed via applications and admin assignments */}
    </div>
  );
}


