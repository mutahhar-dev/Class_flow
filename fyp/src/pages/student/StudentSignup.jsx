/**
 * StudentSignup Component
 * 
 * Professional sign-up page for new students with:
 * - Modern, elegant design with gradient backgrounds
 * - Comprehensive form validation
 * - Password strength indicator
 * - Real-time error handling
 * - Two-column layout with inspirational poster
 * - Backend integration with role_id = 3 for students
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function StudentSignup() {
  const navigate = useNavigate();
  const { register, isAuthenticated, error } = useAuth();
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });

  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/student/home');
    }
  }, [isAuthenticated, navigate]);

  // Prevent body scrolling
  useEffect(() => {
    document.body.style.overflowY = 'hidden';
    document.documentElement.style.overflowY = 'hidden';
    
    return () => {
      document.body.style.overflowY = '';
      document.documentElement.style.overflowY = '';
    };
  }, []);

  // Calculate password strength
  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^a-zA-Z0-9]/.test(password)) strength += 1;
    return strength;
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setFormData(prev => ({
      ...prev,
      [name]: fieldValue
    }));

    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Update password strength indicator
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    // Full Name validation
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = 'Full name must be at least 3 characters';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter';
    } else if (!/[0-9]/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one number';
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Terms validation
    if (!formData.acceptTerms) {
      newErrors.acceptTerms = 'You must accept the terms and conditions';
    }

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSignup = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Register with role_id = 3 for students
      await register(formData.fullName, formData.email, formData.password, 3);
      navigate('/student/home');
    } catch (err) {
      setFormErrors({
        submit: err.message || 'Registration failed. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  // Get password strength label and color
  const getPasswordStrengthInfo = () => {
    if (passwordStrength === 0) return { label: '', color: '' };
    if (passwordStrength <= 2) return { label: 'Weak', color: '#ef4444' };
    if (passwordStrength <= 3) return { label: 'Fair', color: '#f59e0b' };
    if (passwordStrength <= 4) return { label: 'Good', color: '#3b82f6' };
    return { label: 'Strong', color: '#10b981' };
  };

  const strengthInfo = getPasswordStrengthInfo();

  return (
    <div 
      className="fixed inset-0 h-screen w-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50"
      style={{ overflowY: 'hidden', height: '100vh', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      {/* Main Container with Perfect Centering */}
      <div className="h-full w-full flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            
            {/* LEFT COLUMN - Poster Image */}
            <div className="hidden lg:flex items-center justify-center">
              <div className="relative w-full max-w-lg h-[600px] rounded-3xl overflow-hidden shadow-2xl">
                {/* Background Image */}
                <div 
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage: 'url(https://images.unsplash.com/photo-1557821552-17105176677c?w=1200&q=80)'
                  }}
                >
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-900/75 via-indigo-900/65 to-blue-900/75"></div>
                  
                  {/* Content Overlay */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8 py-12 text-white">
                    <div className="space-y-6">
                      <div className="inline-flex items-center rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-semibold px-4 py-2 border border-white/30">
                        Join ClassFlow Today
                      </div>
                      <div>
                        <h2 className="text-4xl font-extrabold mb-4 leading-tight">
                          Start Your
                          <span className="block bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                            Success Story
                          </span>
                        </h2>
                        <p className="text-base text-slate-200 max-w-sm mx-auto leading-relaxed">
                          Join thousands of Cambridge O-Level students mastering their subjects with AI-powered learning
                        </p>
                      </div>
                      
                      {/* Feature Pills */}
                      <div className="flex flex-col gap-3 pt-4">
                        <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-3 border border-white/20 flex items-center gap-3">
                          <span className="text-2xl">🎯</span>
                          <div className="text-left">
                            <div className="font-semibold text-sm">Smart Assessments</div>
                            <div className="text-xs text-slate-300">AI-generated quizzes</div>
                          </div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-3 border border-white/20 flex items-center gap-3">
                          <span className="text-2xl">📊</span>
                          <div className="text-left">
                            <div className="font-semibold text-sm">Progress Tracking</div>
                            <div className="text-xs text-slate-300">Monitor your growth</div>
                          </div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-3 border border-white/20 flex items-center gap-3">
                          <span className="text-2xl">💡</span>
                          <div className="text-left">
                            <div className="font-semibold text-sm">AI Summaries</div>
                            <div className="text-xs text-slate-300">Key concepts explained</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN - Signup Form */}
            <div className="w-full flex items-center justify-center">
              <div className="w-full max-w-sm">
                <div className="bg-white/85 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 px-8 py-10 space-y-6">
              
                  {/* Header */}
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-semibold px-4 py-1.5 shadow-lg">
                      Cambridge O&apos; Levels
                    </div>
                    <h1 className="text-2xl font-extrabold text-slate-900">
                      Create Your Account
                    </h1>
                    <p className="text-sm text-slate-600">
                      Join ClassFlow and start mastering your subjects
                    </p>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSignup} className="space-y-4">
                    {/* Submit Error Message */}
                    {formErrors.submit && (
                      <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                        <p className="text-sm text-red-700 font-medium">⚠️ {formErrors.submit}</p>
                      </div>
                    )}

                    {/* Full Name Field */}
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-slate-900">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="Enter your full name"
                        className={`w-full px-4 py-2.5 rounded-xl border-2 bg-white/50 backdrop-blur-sm transition-all font-medium text-slate-900 placeholder-slate-400 focus:outline-none ${
                          formErrors.fullName
                            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100'
                        }`}
                      />
                      {formErrors.fullName && (
                        <p className="text-xs text-red-600 font-medium">{formErrors.fullName}</p>
                      )}
                    </div>

                    {/* Email Field */}
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-slate-900">
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="your.email@example.com"
                        className={`w-full px-4 py-2.5 rounded-xl border-2 bg-white/50 backdrop-blur-sm transition-all font-medium text-slate-900 placeholder-slate-400 focus:outline-none ${
                          formErrors.email
                            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                            : 'border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100'
                        }`}
                      />
                      {formErrors.email && (
                        <p className="text-xs text-red-600 font-medium">{formErrors.email}</p>
                      )}
                    </div>

                    {/* Password Field */}
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-slate-900">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="Create a strong password"
                          className={`w-full px-4 py-2.5 rounded-xl border-2 bg-white/50 backdrop-blur-sm transition-all font-medium text-slate-900 placeholder-slate-400 focus:outline-none pr-10 ${
                            formErrors.password
                              ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                              : 'border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 transition-colors"
                        >
                          {showPassword ? '👁️' : '👁️‍🗨️'}
                        </button>
                      </div>

                      {/* Password Strength Indicator */}
                      {formData.password && (
                        <div className="mt-2 space-y-1.5">
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <div
                                key={i}
                                className={`flex-1 h-1.5 rounded-full transition-all ${
                                  i < passwordStrength ? 'bg-gradient-to-r from-purple-500 to-indigo-500' : 'bg-slate-200'
                                }`}
                              ></div>
                            ))}
                          </div>
                          <p className="text-xs font-medium" style={{ color: strengthInfo.color }}>
                            {strengthInfo.label && `Password Strength: ${strengthInfo.label}`}
                          </p>
                        </div>
                      )}

                      {formErrors.password && (
                        <p className="text-xs text-red-600 font-medium">{formErrors.password}</p>
                      )}
                    </div>

                    {/* Confirm Password Field */}
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-slate-900">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          placeholder="Re-enter your password"
                          className={`w-full px-4 py-2.5 rounded-xl border-2 bg-white/50 backdrop-blur-sm transition-all font-medium text-slate-900 placeholder-slate-400 focus:outline-none pr-10 ${
                            formErrors.confirmPassword
                              ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                              : 'border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 transition-colors"
                        >
                          {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                        </button>
                      </div>
                      {formErrors.confirmPassword && (
                        <p className="text-xs text-red-600 font-medium">{formErrors.confirmPassword}</p>
                      )}
                    </div>

                    {/* Terms & Conditions */}
                    <div className="flex items-start gap-2 pt-2">
                      <input
                        type="checkbox"
                        id="acceptTerms"
                        name="acceptTerms"
                        checked={formData.acceptTerms}
                        onChange={handleInputChange}
                        className="mt-1 w-5 h-5 rounded border-2 border-slate-300 text-purple-600 focus:ring-2 focus:ring-purple-200 cursor-pointer"
                      />
                      <label htmlFor="acceptTerms" className="text-xs text-slate-700 cursor-pointer flex-1">
                        I agree to ClassFlow&apos;s{' '}
                        <a href="#" className="text-purple-600 font-semibold hover:underline">
                          Terms of Service
                        </a>
                        {' '}and{' '}
                        <a href="#" className="text-purple-600 font-semibold hover:underline">
                          Privacy Policy
                        </a>
                      </label>
                    </div>
                    {formErrors.acceptTerms && (
                      <p className="text-xs text-red-600 font-medium">{formErrors.acceptTerms}</p>
                    )}

                    {/* Sign Up Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full mt-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:from-slate-400 disabled:to-slate-400 text-white font-bold py-3 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Creating account...
                        </>
                      ) : (
                        'Create Account'
                      )}
                    </button>

                    {/* Login Link */}
                    <div className="text-center pt-2">
                      <p className="text-sm text-slate-600">
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={() => navigate('/student/login')}
                          className="text-purple-600 font-semibold hover:text-purple-700 transition-colors"
                        >
                          Sign in here
                        </button>
                      </p>
                    </div>
                  </form>

                  {/* Divider */}
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-3 bg-white text-slate-500 font-medium">Or continue as</span>
                    </div>
                  </div>

                  {/* Guest Access Button */}
                  <button
                    type="button"
                    onClick={() => navigate('/student/home')}
                    className="w-full border-2 border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 font-semibold py-3 rounded-xl transition-all hover:bg-slate-50"
                  >
                    Continue as Guest
                  </button>
                </div>

                {/* Footer Help Link */}
                <div className="text-center mt-4">
                  <p className="text-xs text-slate-600">
                    Having trouble?{' '}
                    <a href="#" className="text-purple-600 font-semibold hover:underline">
                      Contact support
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
