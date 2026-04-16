import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../utils/apiClient';

export default function ApplyTeacher() {
  const { user } = useAuth();
  const [bio, setBio] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [demoLinks, setDemoLinks] = useState('');
  const [desiredCourses, setDesiredCourses] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      setStatus('You must be logged in to apply');
      return;
    }
    setLoading(true);
    setStatus('');
    try {
      const payload = {
        user_id: user.user_id,
        bio,
        qualifications,
        demo_links: demoLinks,
        desired_courses: desiredCourses.split(',').map((s) => s.trim()).filter(Boolean),
      };
      await apiClient.createTeacherApplication(payload);
      setStatus('Application submitted. Admin will review it.');
    } catch (err) {
      setStatus(err.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Apply to Teach</h2>
          <p className="text-sm text-gray-500">Provide your information and demo lecture links for admin review.</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Bio</label>
            <textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} className="mt-1 block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Qualifications</label>
            <textarea rows={3} value={qualifications} onChange={(e) => setQualifications(e.target.value)} className="mt-1 block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Demo lecture links (comma separated)</label>
            <input value={demoLinks} onChange={(e) => setDemoLinks(e.target.value)} className="mt-1 block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Desired course IDs (comma separated)</label>
            <input value={desiredCourses} onChange={(e) => setDesiredCourses(e.target.value)} placeholder="e.g. 1,2" className="mt-1 block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>

          <div className="flex items-center justify-end gap-3">
            <button onClick={handleSubmit} disabled={loading} className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-500 text-white font-semibold rounded-lg shadow-md disabled:opacity-60">
              {loading ? 'Submitting…' : 'Submit Application'}
            </button>
          </div>

          {status && <div className="text-sm text-gray-700">{status}</div>}
        </div>
      </div>
    </div>
  );
}
