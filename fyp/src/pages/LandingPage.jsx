/**
 * LandingPage Component
 * 
 * This is the main landing page for ClassFlow - an AI-powered educational platform
 * for Cambridge O-Level students. It features:
 * - Full-screen background with abstract book/student imagery
 * - Hero section with call-to-action buttons
 * - Feature cards highlighting key platform capabilities
 * - Live preview dashboard showing student progress
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  // React Router hook to enable navigation between pages
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      {/* ============================================
          MAIN CONTAINER
          Full-screen container with centered content
          ============================================ */}
      
      {/* ============================================
          BACKGROUND LAYER
          Fixed background that covers entire viewport
          ============================================ */}
      <div className="fixed inset-0 z-0">
        {/* Background Image Container */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed"
          style={{
            // Unsplash image of books/study materials - abstract and educational
            backgroundImage: 'url(https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1920&q=80)',
            // Apply filters to make image more abstract and less distracting
            filter: 'blur(1px) brightness(0.7) saturate(1.2)'
          }}
        >
          {/* Primary Gradient Overlay - Blue/Indigo tones for brand consistency
              Low opacity (40%/35%) allows background image to show through */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-blue-800/35 to-indigo-900/40"></div>
          
          {/* Secondary Gradient Overlay - Dark bottom fade for better text contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 via-transparent to-transparent"></div>
          
          {/* Abstract Pattern Overlay - Radial gradients for visual interest
              Creates subtle light spots that add depth without distraction */}
          <div 
            className="absolute inset-0 opacity-20" 
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(99, 102, 241, 0.3) 0%, transparent 50%)'
            }}
          ></div>
        </div>
      </div>
      
      {/* ============================================
          CONTENT LAYER
          All visible content sits above background (z-10)
          ============================================ */}
      <div className="relative z-10 w-full max-w-5xl grid gap-10 md:grid-cols-2 items-center">
        
        {/* ============================================
            LEFT COLUMN - Hero Content
            Main marketing message and call-to-actions
            ============================================ */}
        <div className="text-center md:text-center">
          
          {/* Top Badge - Platform identifier */}
          <div className="inline-flex items-center rounded-full bg-white/20 backdrop-blur-md text-white border-2 border-white/40 px-4 py-1.5 text-xs font-semibold mb-4 shadow-lg shadow-white/10 hover:bg-white/25 hover:border-white/50 transition-all duration-300">
            AI-Powered Cambridge Learning
          </div>
          
          {/* Main Headline */}
          <h1 className="text-3xl md:text-[34px] font-extrabold mb-3 leading-tight text-white">
            Redefine your study flow with{' '}
            {/* Gradient text effect for "agentic learning" - highlights key differentiator */}
            <span className="bg-gradient-to-r from-blue-300 to-emerald-300 bg-clip-text text-transparent">
              agentic learning
            </span>
            .
          </h1>
          
          {/* Subheadline - Platform value proposition */}
          <p className="text-sm md:text-[15px] text-slate-100 max-w-xl mx-auto mb-5">
            Upload lectures once, let ClassFlow handle AI summaries, quizzes, weak-topic detection
            and dashboards for O&apos; Levels students and instructors.
          </p>
          
          {/* ============================================
              CALL-TO-ACTION BUTTONS
              Three buttons for different user roles
              ============================================ */}
          <div className="flex flex-wrap justify-center gap-3 mb-4">
            
            {/* Primary CTA - Student Login Button
                Most prominent button with gradient and glow effects */}
            <button
              type="button"
              className="group inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 text-white text-sm font-medium px-6 py-3 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:scale-105 transition-all duration-300 hover:from-blue-500 hover:via-blue-400 hover:to-indigo-500"
              onClick={() => navigate('/student/login')}
            >
              <span className="relative z-10">Continue as Student</span>
              {/* Hover overlay effect - white glow on hover */}
              <div className="absolute inset-0 rounded-full bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
            
            {/* Secondary CTA - Teacher Login Button
                Glassmorphic style with transparent background */}
            <button
              type="button"
              className="group inline-flex items-center justify-center rounded-full border-2 border-white/40 text-white text-sm font-medium px-6 py-3 bg-white/10 backdrop-blur-md hover:bg-white/20 hover:border-white/60 hover:scale-105 transition-all duration-300 shadow-lg shadow-white/10 hover:shadow-xl hover:shadow-white/20"
              onClick={() => navigate('/teacher/login')}
            >
              Instructor Console
            </button>
            
            {/* Tertiary CTA - Admin Login Button
                Subtle button for admin access */}
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full text-white/90 text-sm font-medium px-6 py-3 hover:text-white hover:bg-white/10 hover:backdrop-blur-md hover:scale-105 transition-all duration-300 border border-transparent hover:border-white/30"
              onClick={() => navigate('/admin/login')}
            >
              Admin Tool
            </button>
          </div>
          
          {/* ============================================
              FEATURE CARDS
              Two cards highlighting key platform features
              ============================================ */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 mt-4 text-xs text-slate-200">
            
            {/* Feature Card 1 - Chapter-level Notes */}
            <div className="group max-w-xs bg-white/15 backdrop-blur-md rounded-2xl p-5 border border-white/30 shadow-xl shadow-black/20 hover:bg-white/20 hover:border-white/40 hover:scale-105 hover:shadow-2xl hover:shadow-black/30 transition-all duration-300">
              <strong className="block text-sm text-white mb-1.5 font-semibold">Chapter-level notes</strong>
              <span className="text-slate-200 leading-relaxed">Summaries and key formulas generated from lecture videos.</span>
            </div>
            
            {/* Feature Card 2 - Adaptive Quizzes */}
            <div className="group max-w-xs bg-white/15 backdrop-blur-md rounded-2xl p-5 border border-white/30 shadow-xl shadow-black/20 hover:bg-white/20 hover:border-white/40 hover:scale-105 hover:shadow-2xl hover:shadow-black/30 transition-all duration-300">
              <strong className="block text-sm text-white mb-1.5 font-semibold">Adaptive quizzes</strong>
              <span className="text-slate-200 leading-relaxed">MCQs aligned with each topic, tracking mastery over time.</span>
            </div>
          </div>
        </div>
        
        {/* ============================================
            RIGHT COLUMN - Live Preview Dashboard
            Interactive card showing platform capabilities
            ============================================ */}
        <div className="group rounded-3xl p-7 text-white shadow-2xl shadow-black/40 bg-[radial-gradient(circle_at_0_0,#60a5fa,transparent_40%),radial-gradient(circle_at_100%_0,#22c55e,transparent_45%),linear-gradient(to_bottom_right,#020617,#020617)] backdrop-blur-md border-2 border-white/30 hover:border-white/40 hover:shadow-3xl hover:shadow-black/50 transition-all duration-300 hover:scale-[1.02]">
          
          {/* Dashboard Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="text-left mx-auto">
              {/* Section Label */}
              <div className="text-[11px] uppercase tracking-[0.16em] text-slate-300">
                Live Preview
              </div>
              {/* Course Name - Example data */}
              <div className="text-sm font-semibold">
                Physics 5090 – Waves &amp; Optics
              </div>
            </div>
            {/* AI Dashboard Badge */}
            <span className="text-[11px] px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 ml-3 font-medium">
              AI Dashboard
            </span>
          </div>
          
          {/* Dashboard Content */}
          <div className="grid gap-4 mt-3">
            
            {/* Student Snapshot Section */}
            <div>
              {/* Section Title */}
              <div className="text-[11px] uppercase tracking-[0.16em] text-slate-300 text-center mb-1">
                Student Snapshot
              </div>
              
              {/* Mastery Percentage - Large display */}
              <div className="text-2xl font-bold mt-1 text-center">72% mastered</div>
              
              {/* Status Badges */}
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                <span className="text-[11px] px-3 py-1.5 rounded-full bg-blue-500/25 backdrop-blur-sm border border-blue-300/50 font-medium shadow-lg shadow-blue-500/20">
                  3 weak topics detected
                </span>
                <span className="text-[11px] px-3 py-1.5 rounded-full bg-blue-500/25 backdrop-blur-sm border border-blue-300/50 font-medium shadow-lg shadow-blue-500/20">
                  18 quizzes taken
                </span>
              </div>
              
              {/* Recent Activity Timeline */}
              <ul className="mt-3 text-xs space-y-1 text-center">
                <li>
                  <span className="text-blue-200 font-medium">Today</span> – TIR quiz attempted (62%)
                </li>
                <li>Yesterday – Waves basics scored 88% (Strong)</li>
                <li>Mon – Summary generated for &quot;Snell&apos;s Law&quot;</li>
              </ul>
            </div>
            
            {/* Mastery by Topic Section */}
            <div className="border-t border-slate-800 pt-3 mt-2">
              {/* Section Title */}
              <div className="text-[11px] uppercase tracking-[0.16em] text-slate-300 text-center">
                Mastery by Topic
              </div>
              
              {/* Topic Pills - Each shows topic name and mastery status */}
              <div className="mt-2 flex flex-col items-center gap-2">
                {/* Strong Topic */}
                <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-[11px] font-medium shadow-md">
                  Waves fundamentals <span className="ml-2 text-emerald-300 font-semibold">Strong</span>
                </div>
                
                {/* Developing Topic */}
                <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-[11px] font-medium shadow-md">
                  Refraction &amp; TIR <span className="ml-2 text-amber-300 font-semibold">Developing</span>
                </div>
                
                {/* Needs Practice Topic */}
                <div className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-[11px] font-medium shadow-md">
                  Lens formula <span className="ml-2 text-rose-300 font-semibold">Needs practice</span>
                </div>
              </div>
              
              {/* Next Actions Section */}
              <div className="mt-4">
                {/* Section Title */}
                <div className="text-[11px] uppercase tracking-[0.16em] text-slate-300 mb-1.5 text-center">
                  Next actions
                </div>
                
                {/* Recommended Actions List */}
                <ul className="text-xs space-y-1 text-center">
                  <li>Retry quiz: &quot;Snell&apos;s Law applications&quot;</li>
                  <li>Watch 6 min recap: &quot;Critical angle&quot;</li>
                  <li>Download notes: &quot;Exam-style TIR questions&quot;</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
