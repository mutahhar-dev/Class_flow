import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../utils/apiClient';

export default function TeacherHome() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState(null);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      setLoading(true);
      try {
        // fetch teacher application status for this user (if any)
        try {
          const apps = await apiClient.getTeacherApplications({ user_id: user.user_id });
          const list = Array.isArray(apps) ? apps : apps.results || apps || [];
          setApplication(list.length ? list[0] : null);
        } catch (e) {
          setApplication(null);
        }
        // fetch course-teacher assignments for this teacher
        const assignments = await apiClient.getCourseTeachers({ teacher: user.user_id });
        const list = Array.isArray(assignments) ? assignments : assignments.results || assignments;
        // map to courses info and compute student counts
        const courseEntries = list.map(a => ({ course_id: a.course, course_title: a.course_title }));
        let studentsSum = 0;
        for (const c of courseEntries) {
          const enrolls = await apiClient.getCourseEnrollments(c.course_id);
          const enrollList = Array.isArray(enrolls) ? enrolls : enrolls.results || enrolls;
          c.students_count = enrollList.length;
          studentsSum += c.students_count;
        }
        setCourses(courseEntries);
        setTotalStudents(studentsSum);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">Welcome{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}</div>
          <div className="page-subtitle">Upload lectures, manage quizzes and monitor your students' progress.</div>
        </div>
        <div className="pill">Your Courses: {loading ? '…' : courses.map(c => c.course_title).join(', ') || 'None'}</div>
      </div>

      <div className="grid grid-3">
        {application && (
          <div className="card">
            <div className="card-header"><div className="card-title">Application Status</div></div>
            <div style={{ padding: '1rem' }}>
              {application.status === 'pending' && <div className="muted">Your application is pending review.</div>}
              {application.status === 'approved' && <div className="text-green-600">Congratulations — your application was approved. You are hired.</div>}
              {application.status === 'rejected' && <div className="text-red-600">Your application was rejected.</div>}
            </div>
          </div>
        )}
        <div className="card">
          <div className="card-header"><div className="card-title">Your Courses</div></div>
          <p className="metric-large">{loading ? '…' : courses.length}</p>
          <p className="muted">Active courses assigned to you by the admin.</p>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Enrolled Students</div></div>
          <p className="metric-large">{loading ? '…' : totalStudents}</p>
          <p className="muted">Total students across all your courses.</p>
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Average Course Score</div></div>
          <p className="metric-large">{loading ? '…' : '—'}</p>
          <p className="muted">Average quiz performance for your classes.</p>
        </div>
      </div>
    </div>
  );
}


