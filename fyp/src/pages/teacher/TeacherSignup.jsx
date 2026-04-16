import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiClient } from '../../utils/apiClient';

export default function TeacherSignup() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [demoLinks, setDemoLinks] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');
    setLoading(true);
    try {
      const res = await apiClient.register(fullName, email, password);
      const user = res?.user || res;
      if (!user || !user.user_id) throw new Error('Registration succeeded but no user returned');
      try {
        await apiClient.createTeacherApplication({
          user_id: user.user_id,
          bio,
          qualifications: '',
          demo_links: demoLinks,
          desired_courses: [],
        });
        setStatus('Account created and application submitted. Redirecting to login...');
      } catch (appErr) {
        setStatus('Account created but application submission failed: ' + (appErr.message || appErr));
      }
      setTimeout(() => navigate('/teacher/login'), 1400);
    } catch (err) {
      setStatus(err.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Create Teacher Account</h2>
          <p className="text-sm text-gray-500">Create your account and submit an application for review.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full name</label>
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1 block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Short bio</label>
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="mt-1 block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Demo lecture links (comma separated)</label>
            <input value={demoLinks} onChange={(e) => setDemoLinks(e.target.value)} className="mt-1 block w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200" />
          </div>

          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Already applied? <Link to="/teacher/login" className="text-indigo-600 font-medium">Login</Link></div>
            <button type="submit" disabled={loading} className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-500 text-white font-semibold rounded-lg shadow-md disabled:opacity-60">
              {loading ? 'Submitting…' : 'Sign up & Apply'}
            </button>
          </div>

          {status && <div className="text-sm text-gray-700">{status}</div>}
        </form>
      </div>
    </div>
  );
}
