import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { apiClient } from '../../utils/apiClient';
import { getVideoUrl } from '../../utils/videoStorage';

const TABS = ['Lectures', 'Personal Notes', 'Teacher Notes', 'AI Summary', 'Quiz', 'Exam'];

export default function StudentCourseDetail() {
  const { courseId } = useParams();
  const [activeTab, setActiveTab] = useState('Lectures');
  const [course, setCourse] = useState({ id: courseId, title: 'Loading...', progress: 0, lectures: [] });

  const [chapters, setChapters] = useState([]);
  const [expandedChapters, setExpandedChapters] = useState({});
  const [topicsByChapter, setTopicsByChapter] = useState({});
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [topicVideo, setTopicVideo] = useState(null);
  const [personalNotes, setPersonalNotes] = useState('');
  const [showTopicQuiz, setShowTopicQuiz] = useState(false);
  const [showChapterQuiz, setShowChapterQuiz] = useState(false);
  const [currentChapter, setCurrentChapter] = useState(null);
  const [quizScores, setQuizScores] = useState({});

  const keyify = (s) => String(s).replace(/[:]/g, '_').replace(/\s+/g, '_');

  const initializeDummyData = () => {
    const dummyChapters = {
      [course.id]: ['Chapter 1: Fundamentals', 'Chapter 2: Advanced Concepts', 'Chapter 3: Applications']
    };
    
    const dummyTopics = {
      [`${course.id}:Chapter 1: Fundamentals`]: [
        { name: 'Introduction to Basics', description: 'Learn the fundamental concepts and principles' },
        { name: 'Core Principles', description: 'Understand the core principles that form the foundation' },
        { name: 'Practical Examples', description: 'See practical applications of the basics' }
      ],
      [`${course.id}:Chapter 2: Advanced Concepts`]: [
        { name: 'Advanced Theory', description: 'Deep dive into advanced theoretical concepts' },
        { name: 'Complex Problems', description: 'Solve complex problems using advanced techniques' },
        { name: 'Real-world Applications', description: 'Apply advanced concepts to real-world scenarios' }
      ],
      [`${course.id}:Chapter 3: Applications`]: [
        { name: 'Case Studies', description: 'Analyze real-world case studies' },
        { name: 'Project Implementation', description: 'Implement projects using learned concepts' },
        { name: 'Best Practices', description: 'Learn industry best practices and standards' }
      ]
    };

    // Initialize localStorage with dummy data if not exists
    if (!localStorage.getItem('classflowChapters')) {
      localStorage.setItem('classflowChapters', JSON.stringify(dummyChapters));
    }
    if (!localStorage.getItem('classflowTopics')) {
      localStorage.setItem('classflowTopics', JSON.stringify(dummyTopics));
    }
  };

  // Load chapters and topics on mount
  useEffect(() => {
    initializeDummyData();
    
    try {
      const stored = localStorage.getItem('classflowChapters');
      if (stored) {
        const allChapters = JSON.parse(stored);
        const courseChapters = allChapters[course.id] || [];
        setChapters(courseChapters);
        // Expand first chapter by default
        if (courseChapters.length > 0) {
          setExpandedChapters({ [courseChapters[0]]: true });
        }
      }
    } catch (e) {
      console.error('Error loading chapters:', e);
    }

    try {
      const stored = localStorage.getItem('classflowTopics');
      if (stored) {
        setTopicsByChapter(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Error loading topics:', e);
    }

    // Load quiz scores
    try {
      const stored = localStorage.getItem(`quizScores:${course.id}`);
      if (stored) {
        setQuizScores(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Error loading quiz scores:', e);
    }
  }, [course.id]);

  // Fetch course detail from backend
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const detail = await apiClient.getCourseDetail(courseId);
        const mapped = {
          id: detail.course_id || detail.id || courseId,
          title: detail.course_title || detail.title || detail.name || 'Course',
          progress: detail.progress || detail.completion || 0,
          lectures: detail.lectures || [],
        };
        if (mounted) setCourse(mapped);
      } catch (e) {
        console.error('Failed to load course detail', e);
        if (mounted) setCourse({ id: courseId, title: 'Course', progress: 0, lectures: [] });
      }
    };
    load();
    return () => { mounted = false; };
  }, [courseId]);

  // Load topic video when topic is selected
  useEffect(() => {
    const loadTopicVideo = async () => {
      if (selectedTopic) {
        const key = `${course.id}:${selectedTopic.chapter}:${keyify(selectedTopic.name)}`;
        try {
          const video = await getVideoUrl(key);
          setTopicVideo(video);
        } catch (e) {
          console.error('Error loading video:', e);
          setTopicVideo(null);
        }

        // Load personal notes for this topic
        try {
          const saved = localStorage.getItem(
            `studentNotes:${course.id}:${selectedTopic.chapter}:${selectedTopic.name}`
          );
          setPersonalNotes(saved || '');
        } catch (e) {
          console.error('Error loading notes:', e);
        }
      }
    };
    loadTopicVideo();
  }, [selectedTopic, course.id]);

  // Handle video ended event
  const videoRef = React.useRef(null);
  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      const handleVideoEnd = () => {
        setShowTopicQuiz(true);
      };
      videoElement.addEventListener('ended', handleVideoEnd);
      return () => {
        videoElement.removeEventListener('ended', handleVideoEnd);
      };
    }
  }, []);

  const getTopicsForChapter = (chapter) => {
    const key = `${course.id}:${chapter}`;
    return topicsByChapter[key] || [];
  };

  const toggleChapter = (chapter) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapter]: !prev[chapter]
    }));
  };

  const saveQuizScore = (topicKey, score) => {
    const newScores = { ...quizScores, [topicKey]: score };
    setQuizScores(newScores);
    localStorage.setItem(`quizScores:${course.id}`, JSON.stringify(newScores));
  };

  const getTopicQuizScore = (topicKey) => quizScores[topicKey] || null;

  const checkAllTopicsCompleted = (chapter) => {
    const topics = getTopicsForChapter(chapter);
    return topics.length > 0 && topics.every((topic) => {
      const topicKey = `${course.id}:${chapter}:${topic.name}`;
      return getTopicQuizScore(topicKey) !== null;
    });
  };

  const getChapterProgress = (chapter) => {
    const topics = getTopicsForChapter(chapter);
    if (topics.length === 0) return 0;
    const completed = topics.filter((topic) => {
      const topicKey = `${course.id}:${chapter}:${topic.name}`;
      return getTopicQuizScore(topicKey) !== null;
    }).length;
    return Math.round((completed / topics.length) * 100);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">{course.title}</div>
          <div className="page-subtitle">
            Explore chapters, topics, videos and notes for this course.
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="pill-small">
            Course progress <span className="highlight">{course.progress}%</span>
          </div>
          <div className="muted">
            {chapters.length} chapters • {Object.values(topicsByChapter).flat().length} topics
          </div>
        </div>
      </div>

      {/* Navigation Tabs - Top */}
      <div className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content Based on Active Tab */}
      {activeTab === 'Lectures' && (
        <div>
          {showTopicQuiz && selectedTopic && (
            <TopicQuizModal
              course={course}
              topic={selectedTopic}
              onComplete={(score) => {
                const topicKey = `${course.id}:${selectedTopic.chapter}:${selectedTopic.name}`;
                saveQuizScore(topicKey, score);
                setShowTopicQuiz(false);
                // Check if all topics completed
                if (checkAllTopicsCompleted(selectedTopic.chapter)) {
                  setCurrentChapter(selectedTopic.chapter);
                  setShowChapterQuiz(true);
                }
              }}
            />
          )}

          {showChapterQuiz && currentChapter && (
            <ChapterQuizModal
              course={course}
              chapter={currentChapter}
              topics={getTopicsForChapter(currentChapter)}
              quizScores={quizScores}
              onClose={() => {
                setShowChapterQuiz(false);
                setCurrentChapter(null);
              }}
            />
          )}

          <div className="two-column">
          {/* Left Panel: Collapsible Chapters with Topics */}
          <div>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Chapters & Topics</div>
            </div>
            {chapters.length === 0 ? (
              <p className="muted">No chapters available. Ask your teacher to create chapters.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {chapters.map((chapter) => (
                  <div key={chapter}>
                    {/* Chapter Header - Clickable Dropdown */}
                    <button
                      type="button"
                      onClick={() => toggleChapter(chapter)}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        borderRadius: '8px',
                        border: '1px solid #d1d5db',
                        background: expandedChapters[chapter] ? '#f3e8ff' : '#fff',
                        color: '#374151',
                        cursor: 'pointer',
                        textAlign: 'left',
                        fontWeight: '600',
                        transition: 'all 0.2s',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <span>{chapter}</span>
                      <span style={{ fontSize: '0.875rem', opacity: 0.6 }}>
                        {expandedChapters[chapter] ? '▼' : '▶'}
                      </span>
                    </button>

                    {/* Topics List - Collapsible */}
                    {expandedChapters[chapter] && (
                      <div style={{ paddingLeft: '0.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                        {getTopicsForChapter(chapter).length === 0 ? (
                          <p className="muted" style={{ paddingLeft: '0.5rem', fontSize: '0.875rem' }}>
                            No topics in this chapter
                          </p>
                        ) : (
                          getTopicsForChapter(chapter).map((topic) => {
                            const topicKey = `${course.id}:${chapter}:${topic.name}`;
                            const score = getTopicQuizScore(topicKey);
                            return (
                              <div key={topic.name}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedTopic({ ...topic, chapter });
                                    setShowTopicQuiz(false);
                                  }}
                                  style={{
                                    padding: '0.625rem 0.875rem',
                                    borderRadius: '6px',
                                    border: selectedTopic?.name === topic.name && selectedTopic?.chapter === chapter ? '2px solid #7c3aed' : '1px solid #e5e7eb',
                                    background: selectedTopic?.name === topic.name && selectedTopic?.chapter === chapter ? '#f3e8ff' : '#fafafa',
                                    color: selectedTopic?.name === topic.name && selectedTopic?.chapter === chapter ? '#6d28d9' : '#4b5563',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    fontWeight: selectedTopic?.name === topic.name && selectedTopic?.chapter === chapter ? '500' : '400',
                                    fontSize: '0.875rem',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                  }}
                                >
                                  <span>{topic.name}</span>
                                  {score !== null && (
                                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: score >= 70 ? '#10b981' : '#f97316' }}>
                                      {score >= 70 ? '✓' : '⚠'} {score}%
                                    </span>
                                  )}
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

          {/* Right Panel: Video Player + Personal Notes Side-by-Side */}
          <div>
          {selectedTopic ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Video Player Section */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">{selectedTopic.name}</div>
                  <div className="card-subtitle">{selectedTopic.chapter}</div>
                </div>

                {/* Video Player Area */}
                <div
                  style={{
                    borderRadius: '12px',
                    background: topicVideo
                      ? '#000'
                      : 'linear-gradient(135deg, rgba(37,99,235,0.12), rgba(79,70,229,0.16))',
                    padding: topicVideo ? '0' : '2rem',
                    border: '1px solid #d1d5db',
                    aspectRatio: '16 / 9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}
                >
                  {topicVideo ? (
                    <video
                      ref={videoRef}
                      src={topicVideo}
                      controls
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '12px'
                      }}
                    />
                  ) : (
                    <div style={{ textAlign: 'center' }}>
                      <div className="pill-label">Video Player</div>
                      <p className="muted" style={{ marginTop: '0.5rem' }}>
                        No video uploaded for this topic yet.
                      </p>
                      <p className="muted">Ask your teacher to upload a video.</p>
                    </div>
                  )}
                </div>

                {/* Topic Description */}
                {selectedTopic.description && (
                  <div style={{ marginTop: '1rem' }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
                      About this topic
                    </div>
                    <p className="muted">{selectedTopic.description}</p>
                  </div>
                )}
              </div>

              {/* Personal Notes Section - Beside Video */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">📝 Your Personal Notes</div>
                  <div className="card-subtitle">
                    {selectedTopic.chapter} • {selectedTopic.name}
                  </div>
                </div>
                <textarea
                  value={personalNotes}
                  onChange={(e) => {
                    setPersonalNotes(e.target.value);
                  }}
                  style={{
                    width: '100%',
                    minHeight: '280px',
                    borderRadius: '8px',
                    border: '1px solid #d1d5db',
                    padding: '0.875rem',
                    fontFamily: 'inherit',
                    fontSize: '0.875rem',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                  placeholder="Write your notes here while watching the lecture...&#10;✓ Click Save to store your notes&#10;&#10;• Capture key concepts&#10;• Write formulas&#10;• Mark doubts to ask later&#10;• Summarize in your own words"
                />
                <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      localStorage.setItem(
                        `studentNotes:${course.id}:${selectedTopic.chapter}:${selectedTopic.name}`,
                        personalNotes
                      );
                      alert('✓ Notes saved successfully!');
                    }}
                  >
                    💾 Save Notes
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ flex: 1 }}
                    onClick={() => {
                      setPersonalNotes('');
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-header">
                <div className="card-title">Select a Topic</div>
              </div>
              <div
                style={{
                  padding: '3rem 2rem',
                  textAlign: 'center',
                  borderRadius: '12px',
                  background: '#f9fafb',
                  border: '1px dashed #d1d5db'
                }}
              >
                <p className="muted" style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>
                  👈 Select a chapter and topic from the left
                </p>
                <p className="muted">
                  Then you can watch lectures and take notes side-by-side.
                </p>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
      )}

      {activeTab === 'Personal Notes' && (
        <PersonalNotesPage course={course} />
      )}

      {activeTab === 'Teacher Notes' && (
        <TeacherNotesPage course={course} chapters={chapters} />
      )}

      {activeTab === 'AI Summary' && <AiSummaryPage course={course} chapters={chapters} />}

      {activeTab === 'Quiz' && <QuizTab course={course} />}

      {activeTab === 'Exam' && <ExamTab />}
    </div>
  );
}

function PersonalNotesPage({ course }) {
  const [allNotes, setAllNotes] = React.useState([]);

  React.useEffect(() => {
    try {
      const allPersonalNotes = [];
      const prefix = `studentNotes:${course.id}:`;
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) {
          const content = localStorage.getItem(key);
          const parts = key.substring(prefix.length).split(':');
          const chapter = parts[0];
          const topic = parts.slice(1).join(':');
          
          if (content) {
            allPersonalNotes.push({
              key,
              chapter,
              topic,
              content,
              lastModified: new Date().toLocaleString()
            });
          }
        }
      }
      
      setAllNotes(allPersonalNotes.sort((a, b) => a.chapter.localeCompare(b.chapter)));
    } catch (e) {
      console.error('Error loading personal notes:', e);
    }
  }, [course.id]);

  if (allNotes.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <div className="card-title">📝 Your Personal Notes</div>
        </div>
        <div
          style={{
            padding: '3rem 2rem',
            textAlign: 'center',
            borderRadius: '12px',
            background: '#f9fafb',
            border: '1px dashed #d1d5db'
          }}
        >
          <p className="muted">No notes saved yet.</p>
          <p className="muted">Go to Lectures tab and select a topic to start taking notes.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div className="card-title">📝 Your Personal Notes</div>
          <div className="card-subtitle">Total {allNotes.length} notes saved</div>
        </div>
      </div>

      {/* Notes Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
        {allNotes.map((note) => (
          <div key={note.key} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="card-header">
              <div className="card-title" style={{ fontSize: '1rem' }}>{note.topic}</div>
              <div className="card-subtitle">{note.chapter}</div>
            </div>
            <div
              style={{
                flex: 1,
                padding: '0.875rem',
                background: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                minHeight: '120px',
                maxHeight: '200px',
                overflow: 'auto',
                fontSize: '0.875rem',
                lineHeight: '1.5',
                color: '#4b5563',
                whiteSpace: 'pre-wrap',
                wordWrap: 'break-word'
              }}
            >
              {note.content}
            </div>
            <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ flex: 1, fontSize: '0.875rem', padding: '0.5rem' }}
                onClick={() => {
                  const wordCount = note.content.trim().split(/\s+/).length;
                  const charCount = note.content.length;
                  const contentText = note.content;
                  
                  const modal = document.createElement('div');
                  modal.innerHTML = `
                    <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 999; padding: 1rem;">
                      <div style="background: white; border-radius: 16px; max-width: 850px; width: 100%; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 25px 50px rgba(0,0,0,0.2);">
                        <div style="padding: 2rem; border-bottom: 2px solid #f3f4f6; flex-shrink: 0; background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);">
                          <div>
                            <h2 style="margin: 0 0 0.5rem 0; font-size: 1.75rem; color: #1f2937; font-weight: 700;">${note.topic}</h2>
                            <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
                              <span style="display: inline-block; padding: 0.375rem 0.75rem; background: #e0e7ff; color: #4f46e5; border-radius: 6px; font-size: 0.8rem; font-weight: 500;">${note.chapter}</span>
                            </div>
                            <div style="display: flex; gap: 1.5rem; font-size: 0.85rem; color: #6b7280;">
                              <span>${wordCount} words</span>
                              <span>${charCount} characters</span>
                            </div>
                          </div>
                        </div>
                        <div style="flex: 1; overflow-y: auto; padding: 2rem; background: #ffffff;">
                          <div style="white-space: pre-wrap; line-height: 1.9; color: #374151; font-size: 0.95rem; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; letter-spacing: 0.3px;">${note.content}</div>
                        </div>
                        <div style="padding: 1.5rem; border-top: 2px solid #f3f4f6; background: #f9fafb; flex-shrink: 0; display: flex; gap: 0.75rem; justify-content: flex-end;">
                          <button class="closeBtn" style="padding: 0.75rem 1.5rem; background: #e5e7eb; color: #374151; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.2s; font-size: 0.875rem;">Close</button>
                          <button class="copyBtn" style="padding: 0.75rem 1.5rem; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.2s; font-size: 0.875rem;">📋 Copy</button>
                        </div>
                      </div>
                    </div>
                  `;
                  document.body.appendChild(modal);
                  
                  const closeBtn = modal.querySelector('.closeBtn');
                  const copyBtn = modal.querySelector('.copyBtn');
                  
                  closeBtn.addEventListener('click', () => modal.remove());
                  
                  copyBtn.addEventListener('click', () => {
                    navigator.clipboard.writeText(contentText);
                    const originalText = copyBtn.textContent;
                    copyBtn.textContent = '✓ Copied!';
                    setTimeout(() => {
                      copyBtn.textContent = originalText;
                    }, 2000);
                  });
                }}
              >
                👁 View
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ flex: 1, fontSize: '0.875rem', padding: '0.5rem' }}
                onClick={() => {
                  const editModal = document.createElement('div');
                  editModal.innerHTML = `
                    <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 999; padding: 1rem;">
                      <div style="background: white; border-radius: 12px; max-width: 800px; width: 100%; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 20px 25px rgba(0,0,0,0.15);">
                        <div style="padding: 1.5rem; border-bottom: 1px solid #e5e7eb; flex-shrink: 0;">
                          <h3 style="margin: 0 0 0.25rem 0; font-size: 1.5rem; color: #1f2937; font-weight: 600;">Edit Note</h3>
                          <p style="margin: 0; font-size: 0.875rem; color: #6b7280;">${note.chapter} • ${note.topic}</p>
                        </div>
                        <div style="flex: 1; overflow-y: auto; padding: 1.5rem;">
                          <textarea id="editNoteText" style="width: 100%; height: 100%; min-height: 300px; padding: 1rem; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.9rem; font-family: inherit; resize: none; box-sizing: border-box;">${note.content}</textarea>
                        </div>
                        <div style="padding: 1rem; border-top: 1px solid #e5e7eb; background: #f9fafb; flex-shrink: 0; display: flex; gap: 0.75rem;">
                          <button onclick="this.parentElement.parentElement.parentElement.remove()" style="flex: 1; padding: 0.75rem; background: #e5e7eb; color: #374151; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: background 0.2s; font-size: 0.875rem;">Cancel</button>
                          <button id="saveEditBtn" style="flex: 1; padding: 0.75rem; background: #10b981; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: background 0.2s; font-size: 0.875rem;">Save Changes</button>
                        </div>
                      </div>
                    </div>
                  `;
                  document.body.appendChild(editModal);
                  
                  const saveBtn = editModal.querySelector('#saveEditBtn');
                  saveBtn.addEventListener('click', () => {
                    const newContent = editModal.querySelector('#editNoteText').value;
                    if (newContent.trim()) {
                      localStorage.setItem(note.key, newContent);
                      setAllNotes(allNotes.map(n => n.key === note.key ? { ...n, content: newContent } : n));
                      editModal.remove();
                    } else {
                      alert('Note cannot be empty!');
                    }
                  });
                }}
              >
                ✏️ Edit
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1, fontSize: '0.875rem', padding: '0.5rem' }}
                onClick={() => {
                  const text = `Note: ${note.topic}\nChapter: ${note.chapter}\n\n${note.content}`;
                  const blob = new Blob([text], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${note.topic}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                ⬇ Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TeacherNotesPage({ course, chapters }) {
  const [notesByChapter, setNotesByChapter] = React.useState({});

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('classflowNotes');
      if (stored) {
        const allNotes = JSON.parse(stored);
        const filtered = {};
        chapters.forEach((chap) => {
          const key = `${course.id}:${chap}`;
          if (allNotes[key]) {
            filtered[chap] = allNotes[key];
          }
        });
        setNotesByChapter(filtered);
      }
    } catch (e) {
      console.error('Error loading teacher notes:', e);
    }
  }, [course.id, chapters]);

  const chapterList = Object.keys(notesByChapter).length > 0 ? Object.keys(notesByChapter) : chapters;

  if (chapterList.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <div className="card-title">Teacher Notes</div>
        </div>
        <div
          style={{
            padding: '3rem 2rem',
            textAlign: 'center',
            borderRadius: '12px',
            background: '#f9fafb',
            border: '1px dashed #d1d5db'
          }}
        >
          <p className="muted">No chapters available.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div className="card-header">
          <div className="card-title">Teacher Notes by Chapter</div>
          <div className="card-subtitle">View and download notes provided by your teacher</div>
        </div>
      </div>

      {/* Notes Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1rem' }}>
        {chapterList.map((chapter) => (
          <div key={chapter} className="card">
            <div className="card-header">
              <div className="card-title" style={{ fontSize: '1rem' }}>{chapter}</div>
              <div className="card-subtitle">
                {notesByChapter[chapter] ? '✓ Notes available' : 'No notes yet'}
              </div>
            </div>

            {notesByChapter[chapter] ? (
              <div>
                <div
                  style={{
                    padding: '1rem',
                    background: '#f9fafb',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    minHeight: '140px',
                    maxHeight: '240px',
                    overflow: 'auto',
                    fontSize: '0.875rem',
                    lineHeight: '1.6',
                    color: '#4b5563',
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word'
                  }}
                >
                  {notesByChapter[chapter]}
                </div>
                <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1, fontSize: '0.875rem' }}
                    onClick={() => {
                      const text = `Chapter: ${chapter}\n\n${notesByChapter[chapter]}`;
                      const blob = new Blob([text], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${chapter}_notes.txt`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    ⬇ Download
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ flex: 1, fontSize: '0.875rem' }}
                    onClick={() => {
                      const modal = document.createElement('div');
                      modal.innerHTML = `
                        <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999;">
                          <div style="background: white; padding: 2rem; border-radius: 12px; max-width: 600px; width: 90%; max-height: 80vh; overflow: auto;">
                            <h3 style="margin: 0 0 1rem 0; font-size: 1.25rem;">${chapter}</h3>
                            <div style="white-space: pre-wrap; line-height: 1.6; margin-bottom: 1rem;">${notesByChapter[chapter]}</div>
                            <button onclick="this.parentElement.parentElement.remove()" style="width: 100%; padding: 0.75rem; background: #2563eb; color: white; border: none; border-radius: 8px; cursor: pointer;">Close</button>
                          </div>
                        </div>
                      `;
                      document.body.appendChild(modal);
                    }}
                  >
                    👁 View Full
                  </button>
                </div>
              </div>
            ) : (
              <div
                style={{
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  color: '#9ca3af',
                  fontSize: '0.875rem'
                }}
              >
                <p>No notes uploaded for this chapter yet.</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function TeacherNotesTab({ course }) {
  if (!course.teacherNotes.length) {
    return <p className="muted">Your teacher has not uploaded any extra notes yet.</p>;
  }
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">Teacher Resources</div>
      </div>
      <ul className="list-plain">
        {course.teacherNotes.map((note) => (
          <li key={note.id}>
            <strong>{note.title}</strong>
            <br />
            <span className="muted">Type: {note.type.toUpperCase()} • Dummy link: {note.link}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AiSummaryPage({ course, chapters }) {
  const [summariesByChapter, setSummariesByChapter] = React.useState({});

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('aiSummaries');
      if (stored) {
        const allSummaries = JSON.parse(stored);
        const filtered = {};
        chapters.forEach((chap) => {
          const key = `${course.id}:${chap}`;
          if (allSummaries[key]) {
            filtered[chap] = allSummaries[key];
          }
        });
        setSummariesByChapter(filtered);
      } else {
        const mockSummaries = {};
        const allSummaries = {};
        chapters.forEach((chap) => {
          const mockContent = generateMockAISummary(chap);
          const key = `${course.id}:${chap}`;
          mockSummaries[chap] = mockContent;
          allSummaries[key] = mockContent;
        });
        setSummariesByChapter(mockSummaries);
        localStorage.setItem('aiSummaries', JSON.stringify(allSummaries));
      }
    } catch (e) {
      console.error('Error loading AI summaries:', e);
    }
  }, [course.id, chapters]);

  const chapterList = Object.keys(summariesByChapter).length > 0 ? Object.keys(summariesByChapter) : chapters;

  if (chapterList.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <div className="card-title">🤖 AI-Generated Summaries</div>
        </div>
        <div
          style={{
            padding: '3rem 2rem',
            textAlign: 'center',
            borderRadius: '12px',
            background: '#f9fafb',
            border: '1px dashed #d1d5db'
          }}
        >
          <p className="muted">No chapters available.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div className="card-header">
          <div className="card-title">🤖 AI-Generated Summaries by Chapter</div>
          <div className="card-subtitle">Summaries generated from lecture transcripts using LLM</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1rem' }}>
        {chapterList.map((chapter) => (
          <div key={chapter} className="card">
            <div className="card-header">
              <div className="card-title" style={{ fontSize: '1rem' }}>{chapter}</div>
              <div className="card-subtitle">✓ Summary available</div>
            </div>

            {summariesByChapter[chapter] ? (
              <div>
                <div
                  style={{
                    padding: '1rem',
                    background: '#f9fafb',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    minHeight: '140px',
                    maxHeight: '240px',
                    overflow: 'auto',
                    fontSize: '0.875rem',
                    lineHeight: '1.6',
                    color: '#4b5563',
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word'
                  }}
                >
                  {summariesByChapter[chapter]}
                </div>
                <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1, fontSize: '0.875rem' }}
                    onClick={() => {
                      const text = `Chapter: ${chapter}\n\n${summariesByChapter[chapter]}`;
                      const blob = new Blob([text], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${chapter}_summary.txt`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    ⬇ Download
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ flex: 1, fontSize: '0.875rem' }}
                    onClick={() => {
                      const modal = document.createElement('div');
                      modal.innerHTML = `
                        <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999;">
                          <div style="background: white; padding: 2rem; border-radius: 12px; max-width: 700px; width: 90%; max-height: 80vh; overflow: auto;">
                            <h3 style="margin: 0 0 1rem 0; font-size: 1.25rem; color: #1f2937;">${chapter}</h3>
                            <div style="white-space: pre-wrap; line-height: 1.6; margin-bottom: 1.5rem; color: #4b5563; font-size: 0.9rem;">${summariesByChapter[chapter]}</div>
                            <button onclick="this.parentElement.parentElement.remove()" style="width: 100%; padding: 0.75rem; background: #2563eb; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 500;">Close</button>
                          </div>
                        </div>
                      `;
                      document.body.appendChild(modal);
                    }}
                  >
                    👁 View Full
                  </button>
                </div>
              </div>
            ) : (
              <div
                style={{
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  color: '#9ca3af',
                  fontSize: '0.875rem'
                }}
              >
                <p>Summary not available yet.</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function generateMockAISummary(chapterName) {
  return `Key Concepts:
• Fundamental principles and definitions
• Core theories and frameworks
• Important relationships and connections

Learning Objectives:
✓ Understand the main concepts
✓ Apply knowledge to real-world scenarios
✓ Analyze complex problems

Important Points:
1. Introduction to foundational concepts
2. Development of understanding through examples
3. Application in practical scenarios
4. Connection to broader topics

Key Questions:
• What are the main takeaways?
• How do these concepts relate to previous chapters?
• Where can these principles be applied?

Practice Focus Areas:
• Problem-solving with learned concepts
• Comparison with related topics
• Real-world application examples

Recommended Review: 15-20 min | Difficulty: Intermediate`;
}

function TopicQuizModal({ course, topic, onComplete }) {
  const [currentQuestion, setCurrentQuestion] = React.useState(0);
  const [selectedAnswers, setSelectedAnswers] = React.useState({});
  const [showResults, setShowResults] = React.useState(false);

  const questions = [
    {
      id: 1,
      stem: `What is the main focus of "${topic.name}"?`,
      options: ['Understanding core concepts', 'Memorizing facts', 'Passing tests', 'Entertainment'],
      correct: 'Understanding core concepts'
    },
    {
      id: 2,
      stem: `How does "${topic.name}" contribute to your learning?`,
      options: ['Builds foundational knowledge', 'Is not important', 'Optional content', 'Extra credit only'],
      correct: 'Builds foundational knowledge'
    },
    {
      id: 3,
      stem: `What should you do after completing "${topic.name}"?`,
      options: ['Take the topic quiz', 'Skip to next topic', 'Forget what you learned', 'Wait for instructions'],
      correct: 'Take the topic quiz'
    },
    {
      id: 4,
      stem: `Why is "${topic.name}" important?`,
      options: ['It provides essential skills', 'It is mandatory', 'Everyone learns it', 'No particular reason'],
      correct: 'It provides essential skills'
    },
    {
      id: 5,
      stem: `How can you apply "${topic.name}" in practice?`,
      options: ['Through real-world examples and projects', 'Only in exams', 'Never in real life', 'Theoretical only'],
      correct: 'Through real-world examples and projects'
    }
  ];

  const handleAnswer = (questionId, answer) => {
    setSelectedAnswers({ ...selectedAnswers, [questionId]: answer });
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correct) correct++;
    });
    return Math.round((correct / questions.length) * 100);
  };

  const handleSubmit = () => {
    const score = calculateScore();
    setShowResults(true);
    setTimeout(() => {
      onComplete(score);
    }, 2000);
  };

  if (showResults) {
    const score = calculateScore();
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '3rem', maxWidth: '500px', width: '100%', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2rem', color: score >= 70 ? '#10b981' : '#f97316', marginBottom: '1rem' }}>
            {score >= 70 ? 'Excellent!' : 'Keep Learning!'}
          </h2>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#2563eb', marginBottom: '1rem' }}>{score}%</div>
          <p style={{ fontSize: '1rem', color: '#6b7280', marginBottom: '1.5rem' }}>
            {score >= 70 ? 'You have mastered this topic!' : 'Review this topic and try again.'}
          </p>
          <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Redirecting to lecture...</div>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}>
      <div style={{ background: 'white', borderRadius: '16px', padding: '2rem', maxWidth: '700px', width: '100%' }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.5rem' }}>📝 {topic.name} Quiz</div>
          <div style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.5rem' }}>Question {currentQuestion + 1} of {questions.length}</div>
          <div style={{ width: '100%', height: '8px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%`, height: '100%', background: '#2563eb', transition: 'width 0.3s' }} />
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', color: '#1f2937', marginBottom: '2rem', fontWeight: '600' }}>{question.stem}</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
          {question.options.map((option) => (
            <label key={option} style={{ display: 'flex', alignItems: 'center', padding: '1rem', border: '2px solid #e5e7eb', borderRadius: '8px', cursor: 'pointer', background: selectedAnswers[question.id] === option ? '#f0f9ff' : '#fff', borderColor: selectedAnswers[question.id] === option ? '#2563eb' : '#e5e7eb', transition: 'all 0.2s' }}>
              <input
                type="radio"
                name={`question-${question.id}`}
                value={option}
                checked={selectedAnswers[question.id] === option}
                onChange={() => handleAnswer(question.id, option)}
                style={{ marginRight: '0.75rem', width: '20px', height: '20px', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '1rem', color: '#374151' }}>{option}</span>
            </label>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={() => currentQuestion > 0 && setCurrentQuestion(currentQuestion - 1)}
            disabled={currentQuestion === 0}
            style={{ flex: 1, padding: '0.75rem', background: currentQuestion === 0 ? '#e5e7eb' : '#f3f4f6', color: '#374151', border: 'none', borderRadius: '8px', cursor: currentQuestion === 0 ? 'not-allowed' : 'pointer', fontWeight: '600' }}
          >
            Previous
          </button>
          {currentQuestion < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentQuestion(currentQuestion + 1)}
              disabled={!selectedAnswers[question.id]}
              style={{ flex: 1, padding: '0.75rem', background: !selectedAnswers[question.id] ? '#e5e7eb' : '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: !selectedAnswers[question.id] ? 'not-allowed' : 'pointer', fontWeight: '600' }}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!selectedAnswers[question.id]}
              style={{ flex: 1, padding: '0.75rem', background: !selectedAnswers[question.id] ? '#e5e7eb' : '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: !selectedAnswers[question.id] ? 'not-allowed' : 'pointer', fontWeight: '600' }}
            >
              Submit Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ChapterQuizModal({ course, chapter, topics, quizScores, onClose }) {
  const [showResults, setShowResults] = React.useState(false);
  const [chapterScore, setChapterScore] = React.useState(0);

  const topicScores = topics.map((topic) => ({
    topic: topic.name,
    score: quizScores[`${course.id}:${chapter}:${topic.name}`] || 0
  }));

  const averageScore = Math.round(topicScores.reduce((sum, t) => sum + t.score, 0) / topicScores.length);
  const strongTopics = topicScores.filter((t) => t.score >= 70);
  const weakTopics = topicScores.filter((t) => t.score < 70);

  if (!showResults) {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '2rem', maxWidth: '600px', width: '100%' }}>
          <h2 style={{ fontSize: '1.75rem', color: '#1f2937', marginBottom: '1rem' }}>🎓 Chapter Quiz: {chapter}</h2>
          <p style={{ color: '#6b7280', marginBottom: '2rem' }}>You have completed all topics in this chapter. Now take the comprehensive chapter quiz to consolidate your learning.</p>
          <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem' }}>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.75rem' }}>Topics covered in this quiz:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {topics.map((topic) => (
                <div key={topic.name} style={{ fontSize: '0.9rem', color: '#374151' }}>
                  ✓ {topic.name}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ flex: 1, padding: '0.75rem', background: '#e5e7eb', color: '#374151', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              Not Now
            </button>
            <button
              type="button"
              onClick={() => setShowResults(true)}
              style={{ flex: 1, padding: '0.75rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
            >
              Start Chapter Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem', overflowY: 'auto' }}>
      <div style={{ background: 'white', borderRadius: '16px', padding: '2rem', maxWidth: '700px', width: '100%', marginY: '2rem' }}>
        <h2 style={{ fontSize: '1.75rem', color: '#1f2937', marginBottom: '0.5rem', textAlign: 'center' }}>Chapter Progress Report</h2>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '2rem' }}>{chapter}</p>

        <div style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dbeafe 100%)', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>Chapter Average Score</div>
          <div style={{ fontSize: '3rem', fontWeight: 'bold', color: averageScore >= 70 ? '#10b981' : '#f97316' }}>{averageScore}%</div>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            {averageScore >= 70 ? '✓ Excellent understanding!' : '⚠ Review recommended'}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ background: '#f0fdf4', borderRadius: '8px', padding: '1rem', borderLeft: '4px solid #10b981' }}>
            <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>✓ Strong Topics</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#10b981' }}>{strongTopics.length}</div>
          </div>
          <div style={{ background: '#fef3c7', borderRadius: '8px', padding: '1rem', borderLeft: '4px solid #f97316' }}>
            <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>⚠ Weak Topics</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#f97316' }}>{weakTopics.length}</div>
          </div>
        </div>

        <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '1rem', color: '#1f2937', marginBottom: '1rem', fontWeight: '600' }}>Topic-wise Performance:</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {topicScores.map((item) => (
              <div key={item.topic}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span style={{ fontSize: '0.875rem', color: '#374151' }}>{item.topic}</span>
                  <span style={{ fontSize: '0.875rem', fontWeight: 'bold', color: item.score >= 70 ? '#10b981' : '#f97316' }}>
                    {item.score >= 70 ? '✓' : '⚠'} {item.score}%
                  </span>
                </div>
                <div style={{ width: '100%', height: '6px', background: '#e5e7eb', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${item.score}%`, height: '100%', background: item.score >= 70 ? '#10b981' : '#f97316' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {weakTopics.length > 0 && (
          <div style={{ background: '#fef3c7', borderRadius: '8px', padding: '1rem', marginBottom: '2rem', borderLeft: '4px solid #f97316' }}>
            <p style={{ fontSize: '0.875rem', color: '#92400e', margin: 0 }}>
              <strong>Recommendation:</strong> Review {weakTopics.map((t) => t.topic).join(', ')} for better understanding.
            </p>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            type="button"
            onClick={onClose}
            style={{ flex: 1, padding: '0.75rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function QuizTab({ course }) {
  const lecture = course.lectures[0];
  const sampleQuestions = [
    {
      id: 'q1',
      stem: 'Which quantity describes the number of waves passing a point per second?',
      options: ['Amplitude', 'Frequency', 'Wavelength', 'Wave speed'],
      correct: 'Frequency'
    },
    {
      id: 'q2',
      stem: 'What is the correct formula relating wave speed, frequency and wavelength?',
      options: ['v = f / λ', 'v = λ / f', 'v = fλ', 'v = 2πf'],
      correct: 'v = fλ'
    }
  ];

  return (
    <div className="two-column">
      <div className="card">
        <div className="card-header">
          <div className="card-title">AI-Generated Quiz (mock)</div>
        </div>
        {lecture && (
          <p className="muted">
            Linked lecture: <strong>{lecture.title}</strong> • Last score{' '}
            <span className="highlight">{lecture.quiz.lastScore}%</span>
          </p>
        )}
        <ol className="list-plain" style={{ marginTop: '0.6rem' }}>
          {sampleQuestions.map((q) => (
            <li key={q.id} style={{ marginBottom: '0.7rem' }}>
              <strong>{q.stem}</strong>
              <div className="pill-list" style={{ marginTop: '0.3rem' }}>
                {q.options.map((opt) => (
                  <span
                    key={opt}
                    className={`pill-small ${
                      opt === q.correct ? 'highlight' : ''
                    }`}
                  >
                    {opt}
                  </span>
                ))}
              </div>
              <div className="muted">Correct: {q.correct}</div>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-primary">
          Attempt quiz (demo only)
        </button>
      </div>
      <div className="card">
        <div className="card-header">
          <div className="card-title">Mastery Model Explanation</div>
        </div>
        <p className="muted">
          In the full system, each quiz attempt updates your mastery level using a rule-based
          threshold or a probabilistic model like Elo/BKT.
        </p>
        <ul className="list-plain">
          <li>✓ Track how your score changes across attempts.</li>
          <li>✓ Detect topics where you frequently miss similar questions.</li>
          <li>✓ Recommend extra quizzes or summaries on weak topics.</li>
        </ul>
      </div>
    </div>
  );
}

function ExamTab() {
  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">Upcoming Exams</div>
          <div className="card-subtitle">
            Teacher-uploaded exams with specific dates and time durations (dummy data here).
          </div>
        </div>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Exam</th>
            <th>Date</th>
            <th>Time</th>
            <th>Duration</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Physics 5090 – Waves Topic Test</td>
            <td>21 Aug 2025</td>
            <td>6:00 PM</td>
            <td>45 min</td>
            <td>
              <span className="badge badge-warning">Scheduled</span>
            </td>
          </tr>
          <tr>
            <td>Math 4024 – Algebra Mock</td>
            <td>25 Aug 2025</td>
            <td>4:30 PM</td>
            <td>60 min</td>
            <td>
              <span className="badge badge-warning">Scheduled</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}


