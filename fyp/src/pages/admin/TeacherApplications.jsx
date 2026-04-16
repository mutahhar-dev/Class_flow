import React, { useEffect, useState } from 'react';
import { apiClient } from '../../utils/apiClient';

export default function TeacherApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiClient.getTeacherApplications({ status: 'pending' });
      setApps(Array.isArray(data) ? data : data.results || data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (id) => {
    try {
      await apiClient.approveTeacherApplication(id);
      load();
    } catch (err) { alert(err.message || 'Approve failed'); }
  };

  const handleReject = async (id) => {
    try {
      await apiClient.rejectTeacherApplication(id);
      load();
    } catch (err) { alert(err.message || 'Reject failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">Teacher Applications</div>
          <div className="page-subtitle">Review pending teacher applications and approve or reject.</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Pending Applications</div></div>
        <div style={{ padding: '1rem' }}>
          {loading ? (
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
                    <button className="btn btn-success" onClick={() => handleApprove(a.application_id)}>Approve</button>
                    <button className="btn btn-secondary" onClick={() => handleReject(a.application_id)}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
