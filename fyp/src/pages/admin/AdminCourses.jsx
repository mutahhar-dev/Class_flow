import React, { useEffect, useState } from 'react';
import { apiClient } from '../../utils/apiClient';

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCourse, setNewCourse] = useState({ course_title: '', domain: '' });
  const [newDescription, setNewDescription] = useState('');
  const [assign, setAssign] = useState({ courseId: '', teacherId: '' });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const c = await apiClient.getCourses();
        const list = Array.isArray(c) ? c : c.results || [];
        setCourses(list);

        // load all users with teacher role so dropdown shows every teacher
        try {
          const users = await apiClient.getUsers({ role: 2, _: Date.now() });
          const list = Array.isArray(users) ? users : users.results || users || [];
          const teacherList = list
            .filter(u => ((u.role_name || '').toString().toLowerCase() === 'teacher') || u.role === 2 || u.role_id === 2)
            .map(u => ({
              user_id: u.user_id || u.id,
              full_name: u.full_name || u.fullName || (u.first_name && u.last_name ? `${u.first_name} ${u.last_name}` : u.email || 'Unknown')
            }));
          setTeachers(teacherList);
        } catch (err) {
          console.warn('failed to load users for teachers dropdown', err);
          setTeachers([]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCreateCourse = async () => {
    // prepare payload: domain must be an integer id or null
    const payload = { course_title: newCourse.course_title };
    if (newDescription && newDescription.trim().length > 0) payload.description = newDescription.trim();
    const domainVal = (newCourse.domain || '').toString().trim();
    if (domainVal === '') {
      payload.domain = null;
    } else {
      const parsed = parseInt(domainVal, 10);
      payload.domain = isNaN(parsed) ? null : parsed;
    }
    try {
      await apiClient.createCourse(payload);
      const c = await apiClient.getCourses();
      setCourses(Array.isArray(c) ? c : c.results || []);
      setNewCourse({ course_title: '', domain: '' });
      setNewDescription('');
    } catch (err) {
      const msg = err.message || JSON.stringify(err) || 'Failed to create course';
      alert(msg);
    }
  };

  const handleAssign = async () => {
    if (!assign.courseId || !assign.teacherId) return alert('Select course and teacher');
    const courseId = parseInt(assign.courseId, 10);
    const teacherId = parseInt(assign.teacherId, 10);
    try {
      await apiClient.assignTeacherToCourse(courseId, teacherId);
      alert('Teacher assigned');
      const c = await apiClient.getCourses();
      setCourses(Array.isArray(c) ? c : c.results || []);
      // refresh teacher list so dropdown and teacher view reflect latest assignments
      try {
        const users = await apiClient.getUsers({ role: 2, _: Date.now() });
        const teacherList = Array.isArray(users) ? users : users.results || users || [];
        setTeachers(teacherList);
      } catch (e) {
        console.warn('failed to refresh teachers after assign', e);
      }
      setAssign({ courseId: '', teacherId: '' });
    } catch (err) {
      const message = err.message || 'Failed to assign teacher';
      alert(message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">Courses</div>
          <div className="page-subtitle">Add and manage courses, and see which teacher is assigned to each one.</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Existing Courses</div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Teacher(s)</th>
              <th>Students</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3}>Loading…</td></tr>
            ) : (
              courses.map((c) => (
                <tr key={c.course_id}>
                  <td>{c.course_title}</td>
                  <td>{c.teachers && c.teachers.length > 0 ? c.teachers.map(t => t.teacher_name).join(', ') : '-'}</td>
                  <td>{c.enrollments_count || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '1rem' }} className="card">
        <div className="card-header">
          <div className="card-title">Add Course</div>
        </div>
          <div className="two-column">
          <div>
            <div className="input-group">
              <label className="input-label" htmlFor="course-name">Course Name</label>
              <input id="course-name" className="input-control" value={newCourse.course_title} onChange={(e)=>setNewCourse({...newCourse, course_title: e.target.value})} placeholder="e.g. Biology 5090" />
            </div>
            <div className="input-group">
              <label className="input-label" htmlFor="course-domain">Domain (optional, enter domain id)</label>
              <input id="course-domain" className="input-control" value={newCourse.domain} onChange={(e)=>setNewCourse({...newCourse, domain: e.target.value})} placeholder="Leave empty or enter domain id" />
            </div>
            <div className="input-group">
              <label className="input-label" htmlFor="course-desc">Description (optional)</label>
              <textarea id="course-desc" className="input-control" value={newDescription} onChange={(e)=>setNewDescription(e.target.value)} placeholder="Short course description" />
            </div>
            <button type="button" className="btn btn-primary" style={{ marginTop: '0.5rem' }} onClick={handleCreateCourse}>Save course</button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1rem' }} className="card">
        <div className="card-header">
          <div className="card-title">Assign Teacher to Course</div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', padding: '1rem' }}>
          <select className="input-control" value={assign.courseId} onChange={(e)=>setAssign({...assign, courseId: e.target.value})}>
            <option value="">Select course</option>
            {courses.map(c => <option key={c.course_id} value={c.course_id}>{c.course_title}</option>)}
          </select>
          <select className="input-control" value={assign.teacherId} onChange={(e)=>setAssign({...assign, teacherId: e.target.value})}>
            <option value="">Select teacher</option>
            {teachers.map(t => <option key={t.user_id} value={t.user_id}>{t.full_name}</option>)}
          </select>
          <button className="btn btn-primary" onClick={handleAssign}>Assign</button>
        </div>
      </div>
    </div>
  );
}


