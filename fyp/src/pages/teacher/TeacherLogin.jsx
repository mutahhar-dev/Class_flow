import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function TeacherLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      const roleName = (user.role_name || '').toLowerCase();
      const roleId = user.role || user.role_id;

      // allow users who have applied (pending/rejected/approved) to access the teacher console
      let apps = [];
      try {
        apps = await apiClient.getTeacherApplications({ user_id: user.user_id });
        apps = Array.isArray(apps) ? apps : apps.results || apps || [];
      } catch (e) {
        apps = [];
      }

      const hasApplication = apps && apps.length > 0;
      if (roleName === 'teacher' || roleId === 2 || hasApplication) {
        navigate('/teacher/home');
      } else {
        setError('Account is not a teacher. Please apply or use a teacher account.');
        setLoading(false);
        return;
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Teacher Sign in</h2>
            <p className="text-sm text-gray-500">Access your instructor dashboard</p>
          </div>
          <div className="text-sm text-indigo-600 font-semibold">Instructor Console</div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="teacher-email" className="block text-sm font-medium text-gray-700">Email</label>
            <div className="mt-1">
              <input
                id="teacher-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                placeholder="you@school.edu"
              />
            </div>
          </div>

          <div>
            <label htmlFor="teacher-password" className="block text-sm font-medium text-gray-700">Password</label>
            <div className="mt-1">
              <input
                id="teacher-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                placeholder="Enter your password"
              />
            </div>
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}

          <div className="flex items-center justify-between text-sm">
            <div className="text-gray-600">Don’t have a teacher account?</div>
            <Link to="/teacher/signup" className="text-indigo-600 font-medium hover:underline">Sign up & apply</Link>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 text-white font-semibold rounded-lg shadow-md focus:outline-none disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


