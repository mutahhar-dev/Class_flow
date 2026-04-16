import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleFromPath = (pathname) => {
  if (pathname.startsWith('/teacher')) return 'teacher';
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/student')) return 'student';
  return 'landing';
};

export function LayoutShell({ sidebar, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const role = roleFromPath(location.pathname);

  const handleRoleChange = (target) => {
    if (target === 'student') navigate('/student/login');
    if (target === 'teacher') navigate('/teacher/login');
    if (target === 'admin') navigate('/admin/login');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="flex items-center justify-between px-7 py-3 bg-slate-950 text-white shadow-sm sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center font-extrabold text-lg">
            CF
          </div>
          <div>
            <div className="font-semibold tracking-[0.16em] uppercase text-sm">
              ClassFlow
            </div>
            <div className="text-xs text-slate-400">
              Agentic Learning for Cambridge O&apos; Levels
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {user && (
            <span className="text-xs text-slate-300 mr-2">
              {user.full_name || user.email}
            </span>
          )}
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-600/50">
            Role:{' '}
            {role === 'landing'
              ? 'Explorer'
              : role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()}
          </span>
          {user ? (
            <button
              onClick={handleLogout}
              className="px-3 py-1 text-xs rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors"
              type="button"
            >
              Logout
            </button>
          ) : (
            <div className="inline-flex p-0.5 rounded-full bg-slate-900/90 border border-slate-600/60">
              <button
                className={`px-3 py-1 text-xs rounded-full ${
                  role === 'student'
                    ? 'bg-white text-slate-900'
                    : 'text-slate-200'
                }`}
                onClick={() => handleRoleChange('student')}
                type="button"
              >
                Student
              </button>
              <button
                className={`px-3 py-1 text-xs rounded-full ${
                  role === 'teacher'
                    ? 'bg-white text-slate-900'
                    : 'text-slate-200'
                }`}
                onClick={() => handleRoleChange('teacher')}
                type="button"
              >
                Teacher
              </button>
              <button
                className={`px-3 py-1 text-xs rounded-full ${
                  role === 'admin'
                    ? 'bg-white text-slate-900'
                    : 'text-slate-200'
                }`}
                onClick={() => handleRoleChange('admin')}
                type="button"
              >
                Admin
              </button>
            </div>
          )}
        </div>
      </header>
      <div className="flex min-h-[calc(100vh-52px)]">
        {sidebar}
        <main className="flex-1 px-7 py-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}


