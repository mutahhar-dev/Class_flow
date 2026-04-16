import React, { useEffect, useState } from 'react';
import { apiClient } from '../../utils/apiClient';

export default function AdminHome() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await apiClient.getPlatformStats();
        setStats(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load platform statistics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div className="page-title-block">
            <div className="page-title">Platform Overview</div>
            <div className="page-subtitle">Loading overview…</div>
          </div>
        </div>
        <div style={{ padding: '2rem', color: '#64748b' }}>Loading dashboard…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="page-header">
          <div className="page-title-block">
            <div className="page-title">Platform Overview</div>
            <div className="page-subtitle">Unable to load statistics</div>
          </div>
        </div>
        <div style={{ padding: '2rem', color: '#b91c1c' }}>{error}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">Platform Overview</div>
          <div className="page-subtitle">High-level summary of ClassFlow usage – courses, teachers and students.</div>
        </div>
      </div>

      <div className="grid grid-4">
        <div className="card">
          <div className="card-title">Students</div>
          <div className="metric-large">{stats.total_students}</div>
          <div className="muted">Total registered students</div>
        </div>
        <div className="card">
          <div className="card-title">Teachers</div>
          <div className="metric-large">{stats.total_teachers}</div>
          <div className="muted">Active teachers</div>
        </div>
        <div className="card">
          <div className="card-title">Courses</div>
          <div className="metric-large">{stats.total_courses}</div>
          <div className="muted">Courses in catalog</div>
        </div>
        <div className="card">
          <div className="card-title">Active Courses</div>
          <div className="metric-large">{stats.active_courses}</div>
          <div className="muted">Courses with enrolled students</div>
        </div>
      </div>

      <div style={{ marginTop: '1.25rem' }} className="card">
        <div className="card-header">
          <div className="card-title">Recent Courses</div>
        </div>
        <div style={{ display: 'grid', gap: '0.75rem', marginTop: '0.75rem' }}>
          {stats.courses_sample && stats.courses_sample.length > 0 ? (
            stats.courses_sample.map((c) => (
              <div key={c.course_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{c.course_title}</div>
                  <div className="muted" style={{ fontSize: '0.875rem' }}>{c.teachers && c.teachers.length > 0 ? c.teachers.join(', ') : 'Staff'}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800 }}>{c.students_count}</div>
                  <div className="muted" style={{ fontSize: '0.75rem' }}>students</div>
                </div>
              </div>
            ))
          ) : (
            <div className="muted">No courses available</div>
          )}
        </div>
      </div>
    </div>
  );
}


