import React, { useEffect, useState } from 'react';
import { apiClient } from '../../utils/apiClient';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  // role default set to student role id (backend uses 1 for Student)
  const [enrollmentsMap, setEnrollmentsMap] = useState({}); // { [studentId]: [enrollments] }

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        // Add a cache-busting query param to ensure we always fetch fresh data from the DB
        const users = await apiClient.getUsers({ role: 1, _: Date.now() });
        const list = Array.isArray(users) ? users : users.results || users || [];
        // Ensure we only show students in the admin list (backend role filter may not be enforced)
        const onlyStudents = list.filter(u => {
          const roleName = (u.role_name || u.roleName || '').toString().toLowerCase();
          return roleName.includes('student') || u.role === 1 || u.role === 'student';
        });
        setStudents(onlyStudents);
      } catch (err) {
        console.error(err);
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // load enrollments for a specific student and cache them
  const loadEnrollmentsFor = async (studentId) => {
    try {
      const data = await apiClient.getStudentEnrollments(studentId);
      // backend may return array or { results: [] }
      const list = Array.isArray(data) ? data : data.results || data || [];
      setEnrollmentsMap(prev => ({ ...prev, [studentId]: list }));
      return list;
    } catch (err) {
      console.error('failed to load enrollments', err);
      setEnrollmentsMap(prev => ({ ...prev, [studentId]: [] }));
      return [];
    }
  };

  const handleAdd = async () => {
    try {
      // Add user flow removed — feature disabled by admin choice
      // Keep compatibility by no-op and reloading list from backend
      const users = await apiClient.getUsers({ role: 1, _: Date.now() });
      const list = Array.isArray(users) ? users : users.results || users || [];
      const onlyStudents = list.filter(u => {
        const roleName = (u.role_name || u.roleName || '').toString().toLowerCase();
        return roleName.includes('student') || u.role === 1 || u.role === 'student';
      });
      setStudents(onlyStudents);
    } catch (err) {
      alert(err.message || 'Failed to refresh student list');
    }
  };

  const handleRemove = async (userId) => {
    if (!confirm('Remove student?')) return;
    try {
      await apiClient.deleteUser(userId);
      // re-fetch from backend to ensure list matches DB and filter to students
      const users = await apiClient.getUsers({ role: 1, _: Date.now() });
      const list = Array.isArray(users) ? users : users.results || users || [];
      const onlyStudents = list.filter(u => {
        const roleName = (u.role_name || u.roleName || '').toString().toLowerCase();
        return roleName.includes('student') || u.role === 1 || u.role === 'student';
      });
      setStudents(onlyStudents);
    } catch (err) {
      alert(err.message || 'Failed to remove student');
    }
  };

  const handleRecordPayment = async (userId) => {
    // removed: recording payments via admin table is disabled
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">Students</div>
          <div className="page-subtitle">Add and remove students from the platform.</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Existing Students</div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Registered Courses</th>
              <th>Payment Update</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}>Loading…</td></tr>
            ) : (
              students.map(s => (
                <tr key={s.user_id}>
                  <td>{s.full_name}</td>
                  <td>{s.email}</td>
                  <td>
                    <div>
                      { typeof enrollmentsMap[s.user_id] === 'undefined' ? (
                        <button className="btn btn-ghost" onClick={async ()=>{ await loadEnrollmentsFor(s.user_id); }}>Load</button>
                      ) : (enrollmentsMap[s.user_id].length > 0 ? (
                        enrollmentsMap[s.user_id].map(e => e.course?.course_title || e.course_title).join(', ')
                      ) : (
                        <span>None</span>
                      )) }
                    </div>
                  </td>
                  <td>
                    { (() => {
                      const enrolls = enrollmentsMap[s.user_id];
                      if (typeof enrolls === 'undefined') return <span>—</span>;
                      if (enrolls.length === 0) return <span>None</span>;
                      const paidByEnroll = enrolls.some(e => e.paid || e.is_paid || e.payment_status === 'paid');
                      const paidByUser = !!(s.payment_note || s.paymentStatus || s.payment_status);
                      const paid = paidByEnroll || paidByUser;
                      return <span>{paid ? 'Paid' : 'Not Paid'}</span>;
                    })() }
                  </td>
                  <td>
                    <button className="btn btn-outline" onClick={()=>handleRemove(s.user_id)}>Remove</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {/* Add Student removed as requested */}
    </div>
  );
}


