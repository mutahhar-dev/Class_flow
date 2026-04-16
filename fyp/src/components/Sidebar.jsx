import React from 'react';
import { NavLink } from 'react-router-dom';

export function Sidebar({ role }) {
  const base = role === 'student' ? '/student' : role === 'teacher' ? '/teacher' : '/admin';

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-full text-sm cursor-pointer transition ${
      isActive
        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-blue-50'
        : 'text-slate-400 hover:bg-slate-900'
    }`;

  return (
    <aside className="hidden md:flex flex-col gap-5 w-64 bg-slate-950 text-slate-100 border-r border-slate-900 px-4 py-5">
      <div>
        <div className="text-xs uppercase tracking-[0.16em] text-slate-500 mb-2">
          {role === 'student' && 'Student Workspace'}
          {role === 'teacher' && 'Teacher Console'}
          {role === 'admin' && 'Admin Tool'}
        </div>
        <nav className="flex flex-col gap-1.5">
          {role === 'student' && (
            <>
              <NavLink to={`${base}/home`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  H
                </span>
                <span>Home</span>
              </NavLink>
              <NavLink to={`${base}/courses`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  C
                </span>
                <span>Courses</span>
              </NavLink>
              <NavLink to={`${base}/progress`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  P
                </span>
                <span>Progress</span>
              </NavLink>
              <NavLink to={`${base}/profile`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  U
                </span>
                <span>Profile</span>
              </NavLink>
            </>
          )}
          {role === 'teacher' && (
            <>
              <NavLink to={`${base}/home`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  H
                </span>
                <span>Home</span>
              </NavLink>
              <NavLink to={`${base}/courses`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  C
                </span>
                <span>Courses & Lectures</span>
              </NavLink>
              <NavLink to={`${base}/students`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  S
                </span>
                <span>Students</span>
              </NavLink>
              <NavLink to={`${base}/assessments`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  Q
                </span>
                <span>Quizzes & Exams</span>
              </NavLink>
            </>
          )}
          {role === 'admin' && (
            <>
              <NavLink to={`${base}/home`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  H
                </span>
                <span>Overview</span>
              </NavLink>
              <NavLink to={`${base}/courses`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  C
                </span>
                <span>Courses</span>
              </NavLink>
              <NavLink to={`${base}/teachers`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  T
                </span>
                <span>Teachers</span>
              </NavLink>
              <NavLink to={`${base}/students`} className={linkClasses}>
                <span className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[11px]">
                  S
                </span>
                <span>Students</span>
              </NavLink>
            </>
          )}
        </nav>
      </div>
      <p className="mt-auto text-[11px] text-slate-500">
        ClassFlow &copy; {new Date().getFullYear()}
        <br />
        Cambridge O&apos; Levels
      </p>
    </aside>
  );
}


