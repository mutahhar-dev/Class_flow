import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function StudentLoginNew() {
  const navigate = useNavigate();
  const { login, isAuthenticated, error } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('/student/home');
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const prev = document.body.style.overflowY;
    document.body.style.overflowY = 'hidden';
    return () => { document.body.style.overflowY = prev; };
  }, []);

  const handleInputChange = (e) => setFormData(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) return setFormError('Please fill required fields');
    setLoading(true);
    try { await login(formData.email, formData.password); navigate('/student/home'); }
    catch (err) { setFormError((err && err.message) ? err.message : 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 p-6">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="hidden lg:flex items-center justify-center">
          <div className="relative w-full max-w-lg h-[520px] rounded-3xl overflow-hidden shadow-2xl">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80')" }} />
            <div className="absolute inset-0 bg-gradient-to-br from-purple-900/60 via-indigo-800/40 to-blue-900/50 flex items-center justify-center p-8">
              <div className="text-center text-white">
                <h2 className="text-3xl font-extrabold">Welcome to ClassFlow</h2>
                <p className="mt-2 text-sm text-white/90 max-w-xs mx-auto">Smarter revision, interactive quizzes and progress tracking for Cambridge O Levels.</p>
                <div className="mt-6 flex gap-3 justify-center">
                  <div className="px-4 py-2 rounded-full bg-white/20 backdrop-blur text-xs font-semibold">Smart Quizzes</div>
                  <div className="px-4 py-2 rounded-full bg-white/20 backdrop-blur text-xs font-semibold">Progress Insights</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full flex items-center justify-center">
          <div className="w-full max-w-md bg-white/95 rounded-3xl p-8 shadow-xl border border-white/60">
            <div className="text-center mb-5">
              <div className="inline-flex items-center rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-semibold px-4 py-1">Cambridge O' Levels</div>
              <h1 className="text-2xl font-extrabold mt-4 text-slate-900">Sign in to your account</h1>
              <p className="text-sm text-slate-600 mt-2">Enter your details to continue to ClassFlow</p>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {(formError || error) && <div className="text-red-600 text-sm font-medium">{formError || error}</div>}

              <div>
                <label className="text-sm font-medium text-slate-700">Email</label>
                <input name="email" value={formData.email} onChange={handleInputChange} placeholder="you@example.com" className="w-full mt-1 px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none" />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Password</label>
                <input name="password" type="password" value={formData.password} onChange={handleInputChange} placeholder="Your password" className="w-full mt-1 px-4 py-2 rounded-xl border-2 border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 outline-none" />
              </div>

              <button type="submit" disabled={loading} className="w-full mt-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-3 rounded-xl shadow hover:shadow-lg transition-colors">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>

              <div className="flex items-center justify-between text-sm text-slate-600 mt-2">
                <button type="button" onClick={() => navigate('/student/signup')} className="text-purple-600 font-semibold hover:underline">Create an account</button>
                <button type="button" onClick={() => navigate('/forgot-password')} className="hover:underline">Forgot password?</button>
              </div>
            </form>

            <div className="mt-6 text-center text-xs text-slate-500">Or continue with</div>
            <div className="mt-3 flex gap-3">
              <button className="flex-1 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50">Google</button>
              <button className="flex-1 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50">Microsoft</button>
            </div>

            <div className="mt-6 text-center text-xs text-slate-500">New to ClassFlow?</div>
            <div className="mt-2 text-center">
              <button onClick={() => navigate('/student/signup')} className="text-purple-600 font-semibold hover:underline">Sign up and get started →</button>
            </div>
          </div>
        </div>
      </div>
    </div>

  );
}
