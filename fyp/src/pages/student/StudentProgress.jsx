import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../utils/apiClient';

export default function StudentProgress() {
  const { user } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [progressData, setProgressData] = useState(null);
  const [quizResults, setQuizResults] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    const fetchProgressData = async () => {
      try {
        if (user?.user_id) {
          const data = await apiClient.getStudentProgress(user.user_id);
          setProgressData(data);
          // Extract quiz results if available
          if (data.quizResults) {
            setQuizResults(data.quizResults);
          } else if (Array.isArray(data)) {
            setQuizResults(data);
          }

          // Fetch enrollments to check if student has courses
          const enrollmentData = await apiClient.getStudentEnrollments(user.user_id);
          setEnrollments(enrollmentData.results || []);
        }
      } catch (err) {
        console.error('Failed to load progress:', err);
        setQuizResults([]);
        setEnrollments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProgressData();
  }, [user]);

  const getMasteryColor = (mastery) => {
    if (mastery === 'Strong' || mastery === 'Excellent') return '#10b981';
    if (mastery === 'Developing') return '#f59e0b';
    return '#ef4444';
  };

  const getMasteryBgColor = (mastery) => {
    if (mastery === 'Strong' || mastery === 'Excellent') return 'rgba(16, 185, 129, 0.1)';
    if (mastery === 'Developing') return 'rgba(245, 158, 11, 0.1)';
    return 'rgba(239, 68, 68, 0.1)';
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#3b82f6';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const filteredQuizResults = selectedFilter === 'all' 
    ? quizResults 
    : quizResults.filter(q => {
        if (selectedFilter === 'strong') return q.mastery === 'Strong' || q.mastery === 'Excellent';
        if (selectedFilter === 'developing') return q.mastery === 'Developing';
        if (selectedFilter === 'weak') return q.mastery === 'Weak' || q.mastery === 'Needs Work';
        return true;
      });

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
              Progress & Analytics
            </div>
            <div style={{ fontSize: '1.125rem', opacity: 0.95 }}>
              Track your learning journey and master your subjects
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', paddingLeft: '1.5rem', paddingRight: '1.5rem' }}>
        {/* Key Metrics Dashboard */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {/* Overall Mastery Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.75rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute',
              top: '-20px',
              right: '-20px',
              width: '100px',
              height: '100px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              opacity: 0.1,
              borderRadius: '50%'
            }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                Overall Mastery
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#1e293b', marginBottom: '0.75rem' }}>
                {progressData?.overall || 0}%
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
                    width: `${progressData?.overall || 0}%`,
                    height: '100%',
                    background: `linear-gradient(90deg, #667eea 0%, #764ba2 100%)`,
                    transition: 'width 0.5s ease-out'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Completed Lectures Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.75rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Completed Lectures
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#3b82f6', marginBottom: '0.75rem' }}>
              {progressData?.completedLectures || 0}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              Learning sessions
            </div>
          </div>

          {/* Quizzes Taken Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.75rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Quizzes Taken
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#10b981', marginBottom: '0.75rem' }}>
              {quizResults.length || 0}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              Assessments completed
            </div>
          </div>

          {/* Average Score Card */}
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '1.75rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Average Score
            </div>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#f59e0b', marginBottom: '0.75rem' }}>
              {progressData?.avgQuizScore || 0}%
            </div>
            <div style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
              Quiz performance
            </div>
          </div>
        </div>

        {/* Weak Topics Alert Section */}
        {progressData?.weakTopics && progressData.weakTopics.length > 0 && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
            borderRadius: '16px',
            padding: '2rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            border: '1px solid #fecaca',
            marginBottom: '2rem'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ fontSize: '1.75rem' }}>⚠️</div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b' }}>
                  Topics Needing Attention
                </div>
                <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                  Focus on these areas to improve your overall performance
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
              {progressData?.weakTopics?.map((topic, index) => (
                <div
                  key={index}
                  style={{
                    background: 'white',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    border: '1px solid #fecaca',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                  }}
                >
                  <div style={{
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    color: topic.severity === 'high' ? '#dc2626' : '#f59e0b',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '0.5rem',
                    background: topic.severity === 'high' ? 'rgba(220, 38, 38, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                    padding: '0.375rem 0.75rem',
                    borderRadius: '6px',
                    display: 'inline-block'
                  }}>
                    {topic.severity === 'high' ? '🔴 High Priority' : '🟡 Medium Priority'}
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>
                    {topic.topic}
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1rem' }}>
                    {topic.course}
                  </div>
                  <button
                    type="button"
                    style={{
                      width: '100%',
                      padding: '0.625rem 1rem',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                    onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                  >
                    Review Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quiz Results Section */}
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
            marginBottom: '1.5rem',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid #e2e8f0',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b' }}>
                📝 Quiz Results Overview
              </div>
              <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                Track your performance across all assessments
              </div>
            </div>
            
            {/* Filter Buttons */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {[
                { value: 'all', label: 'All' },
                { value: 'strong', label: 'Strong' },
                { value: 'developing', label: 'Developing' },
                { value: 'weak', label: 'Weak' }
              ].map(filter => (
                <button
                  key={filter.value}
                  onClick={() => setSelectedFilter(filter.value)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: selectedFilter === filter.value ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#f1f5f9',
                    color: selectedFilter === filter.value ? 'white' : '#475569',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedFilter !== filter.value) {
                      e.target.style.background = '#e2e8f0';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedFilter !== filter.value) {
                      e.target.style.background = '#f1f5f9';
                    }
                  }}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gap: '1rem' }}>
            {filteredQuizResults.map((quiz) => (
              <div
                key={quiz.id}
                style={{
                  padding: '1.5rem',
                  borderRadius: '12px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.08)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                      {quiz.course}
                    </div>
                    <div style={{ fontSize: '1.125rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.75rem' }}>
                      {quiz.lecture}
                    </div>
                    <div style={{
                      display: 'inline-block',
                      padding: '0.375rem 0.75rem',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      fontWeight: '700',
                      color: getMasteryColor(quiz.mastery),
                      background: getMasteryBgColor(quiz.mastery)
                    }}>
                      {quiz.mastery}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                      Score
                    </div>
                    <div style={{
                      fontSize: '2.5rem',
                      fontWeight: '900',
                      color: getScoreColor(quiz.score),
                      lineHeight: '1'
                    }}>
                      {quiz.score}%
                    </div>
                    <div style={{
                      width: '100px',
                      height: '6px',
                      background: '#e2e8f0',
                      borderRadius: '3px',
                      overflow: 'hidden',
                      marginTop: '0.5rem'
                    }}>
                      <div
                        style={{
                          width: `${quiz.score}%`,
                          height: '100%',
                          background: getScoreColor(quiz.score),
                          transition: 'width 0.5s ease-out'
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredQuizResults.length === 0 && (
            <div style={{
              padding: '3rem 2rem',
              textAlign: 'center',
              borderRadius: '12px',
              background: '#f8fafc',
              border: '1px dashed #cbd5e1'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📭</div>
              <div style={{ fontSize: '1.125rem', fontWeight: '700', color: '#64748b' }}>
                No quizzes match this filter
              </div>
            </div>
          )}
        </div>

        {/* Summary Notes Section */}
        {enrollments && enrollments.length > 0 && (
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '2rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            paddingBottom: '1.5rem',
            borderBottom: '1px solid #e2e8f0'
          }}>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#1e293b' }}>
                Summary Notes of Completed Lectures
              </div>
              <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
                Quick review of key concepts from your completed lectures
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {/* Physics Summary */}
            <div style={{
              padding: '1.75rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(59, 130, 246, 0.04) 100%)',
              border: '1px solid #bfdbfe',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(59, 130, 246, 0.15)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            >
              <div style={{
                display: 'inline-block',
                padding: '0.375rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#2563eb',
                background: 'rgba(37, 99, 235, 0.15)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '0.75rem'
              }}>
                Physics
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b', marginBottom: '1rem' }}>
                Introduction to Waves
              </div>
              <div style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.7', marginBottom: '1rem' }}>
                Waves transfer energy without transferring matter; key relation <strong>v = fλ</strong>. Distinguish between transverse and longitudinal waves with real-life examples (guitar strings, sound in air).
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['Wave Properties', 'Energy Transfer', 'Frequency'].map(tag => (
                  <span
                    key={tag}
                    style={{
                      padding: '0.375rem 0.75rem',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      color: '#64748b',
                      background: '#f1f5f9'
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Math Summary */}
            <div style={{
              padding: '1.75rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.08) 0%, rgba(168, 85, 247, 0.04) 100%)',
              border: '1px solid #e9d5ff',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(168, 85, 247, 0.15)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            >
              <div style={{
                display: 'inline-block',
                padding: '0.375rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#7c3aed',
                background: 'rgba(124, 58, 237, 0.15)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '0.75rem'
              }}>
                Mathematics
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b', marginBottom: '1rem' }}>
                Linear Equations Basics
              </div>
              <div style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.7', marginBottom: '1rem' }}>
                Focus on expressing equations in the form <strong>ax + b = 0</strong> and solving for x. Emphasizes isolating the variable and checking solutions by substitution.
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['Linear Equations', 'Variable Isolation', 'Solution Checking'].map(tag => (
                  <span
                    key={tag}
                    style={{
                      padding: '0.375rem 0.75rem',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      color: '#64748b',
                      background: '#f1f5f9'
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Chemistry Summary */}
            <div style={{
              padding: '1.75rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(16, 185, 129, 0.04) 100%)',
              border: '1px solid #a7f3d0',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(16, 185, 129, 0.15)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            >
              <div style={{
                display: 'inline-block',
                padding: '0.375rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#059669',
                background: 'rgba(5, 150, 105, 0.15)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '0.75rem'
              }}>
                Chemistry
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b', marginBottom: '1rem' }}>
                Atomic Structure & Bonding
              </div>
              <div style={{ fontSize: '0.95rem', color: '#475569', lineHeight: '1.7', marginBottom: '1rem' }}>
                Atoms consist of protons, neutrons, and electrons. Understanding electron configuration and valence electrons is crucial for predicting chemical bonding and molecular structure.
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['Atomic Structure', 'Electron Configuration', 'Chemical Bonding'].map(tag => (
                  <span
                    key={tag}
                    style={{
                      padding: '0.375rem 0.75rem',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      color: '#64748b',
                      background: '#f1f5f9'
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
