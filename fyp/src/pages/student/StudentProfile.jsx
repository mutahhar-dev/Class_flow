import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../utils/apiClient';

export default function StudentProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profilePicture, setProfilePicture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrollments, setEnrollments] = useState([]);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    level: 'Not set',
    board: 'Not set'
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (user?.user_id) {
          // Load user profile data
          setProfileData(prev => ({
            ...prev,
            name: user.full_name || '',
            email: user.email || ''
          }));

          // Load enrollments to see courses
          const enrollmentData = await apiClient.getStudentEnrollments(user.user_id);
          setEnrollments(enrollmentData.results || []);
        }
      } catch (err) {
        console.error('Failed to load profile data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setIsEditing(false);
    alert('✓ Profile updated successfully!');
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicture(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const calculateOverallProgress = () => {
    if (enrollments.length === 0) return 0;
    // Calculate average progress from enrollments
    const total = enrollments.reduce((sum, e) => sum + (e.progress || 0), 0);
    return Math.round(total / enrollments.length);
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return '#10b981';
    if (progress >= 60) return '#3b82f6';
    if (progress >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const getProgressLabel = (progress) => {
    if (progress >= 80) return 'Excellent';
    if (progress >= 60) return 'Good';
    if (progress >= 40) return 'In Progress';
    return 'Just Started';
  };

  const overallProgress = calculateOverallProgress();

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: '2rem' }}>
      {/* Header Section with Gradient */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '2rem',
        marginBottom: '2rem'
      }}>
        <div className="page-header" style={{ color: 'white' }}>
          <div className="page-title-block">
            <div style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '0.5rem' }}>
              Welcome back, {profileData.name.split(' ')[0]}!
            </div>
            <div style={{ fontSize: '1.125rem', opacity: 0.95 }}>
              Your learning journey at a glance
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', paddingLeft: '1.5rem', paddingRight: '1.5rem' }}>
        {/* Quick Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {/* Overall Progress Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.75rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Overall Progress
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#1e293b', marginBottom: '0.75rem' }}>
              {overallProgress}%
            </div>
            <div style={{
              width: '100%',
              height: '6px',
              background: '#e2e8f0',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div
                style={{
                  width: `${overallProgress}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, #667eea 0%, #764ba2 100%)`,
                  transition: 'width 0.5s ease-out'
                }}
              />
            </div>
          </div>

          {/* Active Courses Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.75rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Active Courses
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#1e293b', marginBottom: '0.75rem' }}>
              {enrollments.length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              Courses in progress
            </div>
          </div>

          {/* Completed Courses Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.75rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Completed
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#10b981', marginBottom: '0.75rem' }}>
              0
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              Certificates earned
            </div>
          </div>

          {/* Streak Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.75rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Learning Streak
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#f59e0b', marginBottom: '0.75rem' }}>
              12
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              Days in a row
            </div>
          </div>
        </div>

        {/* Profile Information Section */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '2rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0',
          marginBottom: '2rem'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid #e2e8f0',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b' }}>
                📋 Personal Information
              </div>
              <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                Manage your account details
              </div>
            </div>
            <button
              type="button"
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              style={{
                padding: '0.75rem 1.5rem',
                background: isEditing ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#f1f5f9',
                color: isEditing ? 'white' : '#475569',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '700',
                fontSize: '0.95rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: isEditing ? '0 4px 12px rgba(102, 126, 234, 0.4)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (!isEditing) {
                  e.target.style.background = '#e2e8f0';
                }
              }}
              onMouseLeave={(e) => {
                if (!isEditing) {
                  e.target.style.background = '#f1f5f9';
                }
              }}
            >
              {isEditing ? '✓ Save Changes' : '✏️ Edit Profile'}
            </button>
          </div>

          {/* Profile Picture Section */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '2rem'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                position: 'relative',
                display: 'inline-block'
              }}>
                {/* Profile Picture Display */}
                {profilePicture ? (
                  <img
                    src={profilePicture}
                    alt="Profile"
                    style={{
                      width: '150px',
                      height: '150px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '4px solid white',
                      boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
                    }}
                  />
                ) : (
                  <div style={{
                    width: '150px',
                    height: '150px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '3rem',
                    fontWeight: '900',
                    color: 'white',
                    border: '4px solid white',
                    boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
                  }}>
                    {getInitials(profileData.name)}
                  </div>
                )}

                {/* Upload Button Overlay */}
                <label
                  htmlFor="profile-pic-upload"
                  style={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    transition: 'all 0.3s ease',
                    border: '3px solid white'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'scale(1)';
                  }}
                >
                  <span style={{ fontSize: '1.25rem', color: 'white' }}>📷</span>
                </label>
                <input
                  id="profile-pic-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePictureChange}
                  style={{ display: 'none' }}
                />
              </div>
              <div style={{
                marginTop: '1rem',
                fontSize: '0.875rem',
                color: '#64748b',
                fontWeight: '600'
              }}>
                Click camera icon to upload photo
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: isEditing ? '1.5rem' : 0 }}>
            {/* Name Field */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '700', color: '#475569', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Full Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              ) : (
                <div style={{ fontSize: '1.125rem', fontWeight: '700', color: '#1e293b' }}>
                  {profileData.name}
                </div>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '700', color: '#475569', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Email Address
              </label>
              {isEditing ? (
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              ) : (
                <div style={{ fontSize: '1.125rem', fontWeight: '700', color: '#1e293b' }}>
                  {profileData.email}
                </div>
              )}
            </div>

            {/* Level Field */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '700', color: '#475569', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Education Level
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={profileData.level}
                  onChange={(e) => handleInputChange('level', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              ) : (
                <div style={{ fontSize: '1.125rem', fontWeight: '700', color: '#1e293b' }}>
                  {profileData.level}
                </div>
              )}
            </div>

            {/* Board Field */}
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '700', color: '#475569', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Education Board
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={profileData.board}
                  onChange={(e) => handleInputChange('board', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.875rem 1rem',
                    border: '2px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                />
              ) : (
                <div style={{ fontSize: '1.125rem', fontWeight: '700', color: '#1e293b' }}>
                  {profileData.board}
                </div>
              )}
            </div>
          </div>

          {isEditing && (
            <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '1rem' }}>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setProfileData({
                    name: profileData.name,
                    email: profileData.email,
                    level: profileData.level,
                    board: profileData.board
                  });
                }}
                style={{
                  flex: 1,
                  padding: '0.875rem 1.5rem',
                  background: '#f1f5f9',
                  color: '#475569',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '700',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => e.target.style.background = '#e2e8f0'}
                onMouseLeave={(e) => e.target.style.background = '#f1f5f9'}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                style={{
                  flex: 1,
                  padding: '0.875rem 1.5rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '700',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
                }}
              >
                ✓ Save Changes
              </button>
            </div>
          )}
        </div>

        {/* Active Courses Section */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{
              fontSize: '1.75rem',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b' }}>
                Active Courses
              </div>
              <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                Keep your momentum going
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '1.5rem' }}>
            {loading ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                Loading courses...
              </div>
            ) : enrollments.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                No courses enrolled yet. Browse and enroll in a course to get started!
              </div>
            ) : (
              enrollments.map((enrollment) => (
                <div
                  key={enrollment.id}
                  style={{
                    padding: '1.75rem',
                    borderRadius: '12px',
                    background: 'white',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 12px 24px rgba(102, 126, 234, 0.12)';
                  e.currentTarget.style.borderColor = '#dbeafe';
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                    Course
                  </div>
                  <div style={{ fontSize: '1.125rem', fontWeight: '800', color: '#1e293b', lineHeight: '1.4' }}>
                    {enrollment.course_title || 'Course'}
                  </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '700', color: '#64748b' }}>
                      Progress
                    </span>
                    <span style={{
                      fontSize: '0.875rem',
                      fontWeight: '800',
                      color: getProgressColor(enrollment.progress || 0),
                      background: getProgressColor(enrollment.progress || 0) + '14',
                      padding: '0.375rem 0.75rem',
                      borderRadius: '6px'
                    }}>
                      {enrollment.progress || 0}%
                    </span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '7px',
                    background: '#e2e8f0',
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    <div
                      style={{
                        width: `${enrollment.progress || 0}%`,
                        height: '100%',
                        background: `linear-gradient(90deg, ${getProgressColor(enrollment.progress || 0)} 0%, ${getProgressColor(enrollment.progress || 0)}cc 100%)`,
                        transition: 'width 0.5s ease-out'
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.5rem', fontWeight: '600' }}>
                    {getProgressLabel(enrollment.progress || 0)}
                  </div>
                </div>

                <button
                  type="button"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.boxShadow = '0 8px 16px rgba(102, 126, 234, 0.4)';
                    e.target.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.3)';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  Continue Learning
                </button>
              </div>
              ))
            )}
          </div>
        </div>

        {/* Completed Courses Section */}
        {false && (
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{
                fontSize: '1.75rem',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b' }}>
                  Completed Courses
                </div>
                <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                  You earned certificates for these courses
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '1.5rem' }}>
              {[].map((course) => (
                <div
                  key={course.id}
                  style={{
                    padding: '1.75rem',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, rgba(34,197,94,0.08) 0%, rgba(34,197,94,0.04) 100%)',
                    border: '1px solid #86efac',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 12px 24px rgba(34, 197, 94, 0.15)';
                    e.currentTarget.style.transform = 'translateY(-4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {/* Decorative background element */}
                  <div style={{
                    position: 'absolute',
                    top: '-20px',
                    right: '-20px',
                    width: '120px',
                    height: '120px',
                    background: 'rgba(34,197,94,0.1)',
                    borderRadius: '50%',
                    pointerEvents: 'none'
                  }} />

                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ marginBottom: '1.5rem' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                        Completed Course
                      </div>
                      <div style={{ fontSize: '1.125rem', fontWeight: '800', color: '#1e293b', lineHeight: '1.4' }}>
                        {course.name}
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '1.25rem',
                      borderTop: '2px solid #86efac'
                    }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Final Grade
                        </div>
                        <div style={{ fontSize: '1rem', color: '#059669', marginTop: '0.25rem' }}>
                          Certificate Earned ✓
                        </div>
                      </div>
                      <div style={{
                        fontSize: '3rem',
                        fontWeight: '900',
                        color: '#10b981',
                        textAlign: 'center',
                        lineHeight: '1'
                      }}>
                        {course.grade}
                      </div>
                    </div>

                    <button
                      type="button"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        background: '#f1f5f9',
                        color: '#10b981',
                        border: '1px solid #86efac',
                        borderRadius: '8px',
                        fontSize: '0.95rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        marginTop: '1rem',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = '#86efac';
                        e.target.style.color = 'white';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = '#f1f5f9';
                        e.target.style.color = '#10b981';
                      }}
                    >
                      Download Certificate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {true && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.08) 0%, rgba(118, 75, 162, 0.04) 100%)',
            borderRadius: '16px',
            padding: '3rem 2rem',
            textAlign: 'center',
            border: '2px dashed #cbd5e1'
          }}>
            <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>
              No completed courses yet
            </div>
            <div style={{ fontSize: '1rem', color: '#64748b', marginBottom: '1.5rem' }}>
              Complete your active courses to earn certificates and unlock achievements
            </div>
            <button
              type="button"
              style={{
                padding: '0.75rem 1.5rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '700',
                fontSize: '0.95rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              Start Learning Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}


