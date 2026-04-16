import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../utils/apiClient';
import { saveVideo, getVideoUrl } from '../../utils/videoStorage';

function Collapsible({ open, children, duration = 300 }) {
  const innerRef = useRef(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    setHeight(el.scrollHeight || 0);
  }, [open]);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    let ro;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(() => {
        // Continuously track content height while open
        if (open) setHeight(el.scrollHeight || 0);
      });
      ro.observe(el);
    } else {
      // Fallback: poll a bit after open to catch async content growth
      if (open) {
        const id = setInterval(() => setHeight(el.scrollHeight || 0), 150);
        setTimeout(() => clearInterval(id), 1200);
        return () => clearInterval(id);
      }
    }
    return () => {
      if (ro) ro.disconnect();
    };
  }, [open]);

  return (
    <div
      style={{
        overflow: 'hidden',
        maxHeight: open ? height : 0,
        transition: `max-height ${duration}ms ease-in-out`,
        willChange: 'max-height',
      }}
      aria-hidden={!open}
    >
      <div ref={innerRef} className={open ? 'opacity-100 transition-opacity duration-200' : 'opacity-0 transition-opacity duration-200'}>
        {children}
      </div>
    </div>
  );
}

export default function TeacherCourses() {
  const [openCourseIds, setOpenCourseIds] = useState(new Set());
  const [openChapterKeys, setOpenChapterKeys] = useState(new Set());
  const [uploads, setUploads] = useState({}); // key -> { url, name }
  const uploadsRef = useRef({});
  const [chaptersByCourse, setChaptersByCourse] = useState({}); // courseId -> [chapters]
  const [topicsByChapter, setTopicsByChapter] = useState({}); // key(courseId:chapter) -> [{ name, description }]
  const [openTopicsKeys, setOpenTopicsKeys] = useState(new Set()); // collapsible state for topics list per chapter
  const [topicFormByChapter, setTopicFormByChapter] = useState({}); // key -> { name, description, file }
  const topicFormRefs = useRef({}); // key -> DOM element
  const [notesByChapter, setNotesByChapter] = useState({}); // key(courseId:chapter) -> note text
  const [editingNotesKey, setEditingNotesKey] = useState(null); // currently editing note key
  const [openNotesKeys, setOpenNotesKeys] = useState(new Set()); // collapsible state for notes
  const { user } = useAuth();
  const [assignedCourses, setAssignedCourses] = useState(null);
  const [loadingAssigned, setLoadingAssigned] = useState(false);

  // helpers for localStorage persistence of chapters
  const loadStoredChapters = () => {
    try {
      const raw = localStorage.getItem('classflowChapters');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const saveStoredChapters = (map) => {
    try {
      localStorage.setItem('classflowChapters', JSON.stringify(map));
    } catch {}
  };

  const loadStoredTopics = () => {
    try {
      const raw = localStorage.getItem('classflowTopics');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const saveStoredTopics = (map) => {
    try {
      localStorage.setItem('classflowTopics', JSON.stringify(map));
    } catch {}
  };

  const loadStoredNotes = () => {
    try {
      const raw = localStorage.getItem('classflowNotes');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const saveStoredNotes = (map) => {
    try {
      localStorage.setItem('classflowNotes', JSON.stringify(map));
    } catch {}
  };

  const keyify = (s) => String(s).replace(/[:]/g, '_').replace(/\s+/g, '_');

  useEffect(() => {
    // load teacher assigned courses from backend when user present
    const loadAssigned = async () => {
      if (!user) return;
      setLoadingAssigned(true);
      try {
        const assignments = await apiClient.getCourseTeachers({ teacher: user.user_id });
        const list = Array.isArray(assignments) ? assignments : assignments.results || assignments;
        // fetch course details and enrollment counts
        const courses = await Promise.all(
          list.map(async (a) => {
            try {
              const detail = await apiClient.getCourseDetail(a.course);
              const enrolls = await apiClient.getCourseEnrollments(a.course);
              const enrollList = Array.isArray(enrolls) ? enrolls : enrolls.results || enrolls;
              return {
                id: detail.course_id || a.course,
                title: detail.course_title || detail.course_title || detail.title || `Course ${a.course}`,
                category: detail.domain_name || detail.category || 'General',
                level: detail.level || 'N/A',
                lectures: detail.lectures || [],
                enrolled: enrollList.length,
              };
            } catch (e) {
              return { id: a.course, title: `Course ${a.course}`, category: 'General', level: 'N/A', lectures: [], enrolled: 0 };
            }
          })
        );
        setAssignedCourses(courses);
      } catch (err) {
        console.error('Failed to load assigned courses', err);
      } finally {
        setLoadingAssigned(false);
      }
    };
    loadAssigned();

    uploadsRef.current = uploads;
  }, [user]);

  // initialize chapters per course (derive from lectures, else 8 dummy chapters)
  useEffect(() => {
    // Initialize chapters/topics from storage or derive from assigned courses
    const stored = loadStoredChapters();
    if (stored) {
      setChaptersByCourse(stored);
      setTopicsByChapter(loadStoredTopics());
      setNotesByChapter(loadStoredNotes());
      return;
    }

    const initFromAssigned = () => {
      const initial = {};
      const topicsInit = {};
      if (assignedCourses && assignedCourses.length) {
        assignedCourses.forEach((course) => {
          const derived = Array.from(new Set((course.lectures || []).map((l) => l.chapter).filter(Boolean)));
          if (derived.length > 0) initial[course.id] = derived;
          else initial[course.id] = Array.from({ length: 8 }, (_, i) => `Chapter ${i + 1}`);
          initial[course.id].forEach((ch) => {
            topicsInit[`${course.id}:${ch}`] = [];
          });
        });
      }
      setChaptersByCourse(initial);
      saveStoredChapters(initial);
      setTopicsByChapter(topicsInit);
      saveStoredTopics(topicsInit);
    };

    initFromAssigned();
  }, [assignedCourses]);

  const addChapter = (courseId) => {
    setChaptersByCourse((prev) => {
      const current = prev[courseId] || [];
      // Suggest next numeric chapter name
      const nums = current
        .map((c) => {
          const m = /Chapter\s+(\d+)/i.exec(c);
          return m ? parseInt(m[1], 10) : null;
        })
        .filter((n) => typeof n === 'number');
      const nextNum = nums.length ? Math.max(...nums) + 1 : current.length + 1;
      const nextName = `Chapter ${nextNum}`;
      const next = { ...prev, [courseId]: [...current, nextName] };
      saveStoredChapters(next);
      return next;
    });
  };

  const toggleCourse = async (courseId) => {
    setOpenCourseIds((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) next.delete(courseId);
      else next.add(courseId);
      return next;
    });

    // When opening a course, lazily load any saved videos for its chapters
    const chapters = chaptersByCourse[courseId];
    if (chapters && chapters.length) {
      // Load chapter-level videos
      const chapKeys = chapters.map((ch) => `${courseId}:${ch}`);
      const chapResults = await Promise.all(chapKeys.map((k) => getVideoUrl(k)));
      // Load topic-level videos
      const topicEntries = [];
      chapters.forEach((ch) => {
        const list = topicsByChapter[`${courseId}:${ch}`] || [];
        list.forEach((t) => {
          const tk = `${courseId}:${ch}:${keyify(t.name)}`;
          topicEntries.push(tk);
        });
      });
      const topicResults = await Promise.all(topicEntries.map((k) => getVideoUrl(k)));

      setUploads((prev) => {
        const next = { ...prev };
        chapResults.forEach((res, idx) => {
          const key = chapKeys[idx];
          if (res) next[key] = res;
        });
        topicResults.forEach((res, idx) => {
          const key = topicEntries[idx];
          if (res) next[key] = res;
        });
        return next;
      });
    }
  };

  const onUpload = async (courseId, chapter, file) => {
    if (!file) return;
    const key = `${courseId}:${chapter}`;
    await saveVideo(key, file);
    const res = await getVideoUrl(key);
    setUploads((prev) => ({ ...prev, [key]: res || { url: undefined, name: file.name } }));
  };

  const toggleChapterView = (key) => {
    setOpenChapterKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleTopicsList = (key) => {
    setOpenTopicsKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleNotesList = (key) => {
    setOpenNotesKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const generateAINotes = (chapter, courseTitle) => {
    // Simple AI-like note generation (placeholder)
    const notes = `**Chapter: ${chapter}**

**Key Topics:**
- Understanding core concepts and fundamentals
- Practical applications and real-world examples
- Advanced techniques and best practices

**Summary:**
This chapter covers essential knowledge related to ${courseTitle}. Students should focus on mastering the foundational concepts before moving to advanced topics. 

**Learning Objectives:**
1. Understand the main principles
2. Apply concepts to real scenarios
3. Develop practical skills
4. Evaluate different approaches

**Recommended Resources:**
- Textbook chapters and sections
- Online tutorials and videos
- Practice problems and exercises
- Discussion forums and peer learning

**Assessment:**
- Review key concepts regularly
- Complete practice exercises
- Participate in group discussions`;
    return notes;
  };

  const saveNotes = (key, content) => {
    setNotesByChapter((prev) => {
      const next = { ...prev, [key]: content };
      saveStoredNotes(next);
      return next;
    });
    setEditingNotesKey(null);
  };

  const startAddTopic = (chapterKey) => {
    setTopicFormByChapter((prev) => ({
      ...prev,
      [chapterKey]: prev[chapterKey] || { name: '', description: '', file: null },
    }));
    setOpenTopicsKeys((prev) => new Set(prev).add(chapterKey));
    // ensure the form is visible immediately
    setTimeout(() => {
      const el = topicFormRefs.current[chapterKey];
      if (el && el.scrollIntoView) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 50);
  };

  const updateTopicForm = (chapterKey, patch) => {
    setTopicFormByChapter((prev) => ({
      ...prev,
      [chapterKey]: { ...(prev[chapterKey] || { name: '', description: '', file: null }), ...patch },
    }));
  };

  const submitTopic = async (courseId, chapter, chapterKey) => {
    const form = topicFormByChapter[chapterKey];
    if (!form || !form.name.trim()) return;
    const topic = { name: form.name.trim(), description: form.description?.trim() || '' };

    setTopicsByChapter((prev) => {
      const list = prev[chapterKey] || [];
      const next = { ...prev, [chapterKey]: [...list, topic] };
      saveStoredTopics(next);
      return next;
    });

    if (form.file) {
      const tkey = `${courseId}:${chapter}:${keyify(topic.name)}`;
      await saveVideo(tkey, form.file);
      const res = await getVideoUrl(tkey);
      setUploads((prev) => ({ ...prev, [tkey]: res || { url: undefined, name: form.file.name } }));
    }

    // reset form
    setTopicFormByChapter((prev) => ({ ...prev, [chapterKey]: { name: '', description: '', file: null } }));
  };

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      const entries = Object.values(uploadsRef.current);
      entries.forEach((u) => {
        if (u && u.url) URL.revokeObjectURL(u.url);
      });
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Teacher Courses
          </h1>
          <p className="text-gray-600 text-lg">
            Manage your courses, chapters, and learning topics with ease
          </p>
        </div>

        {/* Courses Grid */}
        <div className="space-y-5">
        {(loadingAssigned ? [] : (assignedCourses || [])).map((course) => {
          const chapters = chaptersByCourse[course.id] || [];
          const isOpen = openCourseIds.has(course.id);

          return (
            <div key={course.id} className="rounded-xl border border-slate-200 shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white overflow-hidden">
              <div
                role="button"
                onClick={() => toggleCourse(course.id)}
                className="w-full flex items-center justify-between px-6 py-5 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 cursor-pointer transition-colors duration-200"
              >
                <div className="text-left flex-1">
                  <div className="font-bold text-lg text-gray-900">{course.title}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    <span className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium mr-2">
                      {course.category}
                    </span>
                    <span className="inline-block bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-medium">
                      {course.level}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="px-4 py-2 text-sm font-medium rounded-lg border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors duration-200"
                    onClick={(e) => {
                      e.stopPropagation();
                      addChapter(course.id);
                    }}
                  >
                    Add Chapter
                  </button>
                  <svg
                    className={`h-6 w-6 text-blue-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                  >
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>

              <Collapsible open={isOpen}>
                <div className="px-6 pb-6 bg-gradient-to-b from-slate-50 to-white">
                  {chapters.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <p className="text-sm">No chapters defined yet. Start by adding a chapter!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {chapters.map((chapter) => {
                        const key = `${course.id}:${chapter}`;
                        const uploaded = uploads[key];
                        const isChapterOpen = openChapterKeys.has(key);
                        return (
                          <div key={key} className="rounded-lg border border-slate-200 bg-white p-4 hover:border-blue-300 transition-colors duration-200">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3 flex-1">
                                <button
                                  type="button"
                                  onClick={() => toggleChapterView(key)}
                                  className="inline-flex items-center gap-2 text-left"
                                >
                                  <svg
                                    className={`h-5 w-5 text-blue-600 transition-transform duration-300 ${isChapterOpen ? 'rotate-90' : ''}`}
                                    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                                  >
                                    <path fillRule="evenodd" d="M6.22 3.97a.75.75 0 011.06 0l6 6a.75.75 0 010 1.06l-6 6a.75.75 0 11-1.06-1.06L11.44 10 6.22 4.78a.75.75 0 010-1.06z" clipRule="evenodd" />
                                  </svg>
                                  <span className="font-semibold text-gray-900">{chapter}</span>
                                </button>
                                {uploaded && (
                                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">✓ Video</span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleChapterView(key)}
                                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                                >
                                  {isChapterOpen ? 'Hide' : 'View'}
                                </button>
                              </div>
                            </div>

                            <Collapsible open={isChapterOpen}>
                              <div className="pt-4 space-y-5">
                                {/* Chapter Notes Section */}
                                <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
                                  <div className="flex items-center justify-between px-5 py-3 bg-gradient-to-r from-amber-50 to-orange-50">
                                    <div className="font-semibold text-gray-900">Chapter Notes</div>
                                    <div className="flex items-center gap-2">
                                      {!notesByChapter[key] && editingNotesKey !== key && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const aiNotes = generateAINotes(chapter, course.title);
                                            saveNotes(key, aiNotes);
                                          }}
                                          className="px-4 py-2 text-sm font-medium rounded-lg border border-purple-300 bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors duration-200"
                                        >
                                          Generate with AI
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => toggleNotesList(key)}
                                        className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                                      >
                                        {openNotesKeys.has(key) ? 'Hide' : 'Show'}
                                      </button>
                                    </div>
                                  </div>
                                  <Collapsible open={openNotesKeys.has(key)}>
                                    <div className="px-5 py-5">
                                      {editingNotesKey === key ? (
                                        <div className="space-y-3">
                                          <textarea
                                            rows={8}
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all font-mono"
                                            value={notesByChapter[key] || ''}
                                            onChange={(e) => setNotesByChapter((prev) => ({ ...prev, [key]: e.target.value }))}
                                            placeholder="Enter chapter notes here..."
                                          />
                                          <div className="flex items-center gap-2">
                                            <button
                                              type="button"
                                              className="px-5 py-2 text-sm font-bold rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all duration-200"
                                              onClick={() => saveNotes(key, notesByChapter[key])}
                                            >
                                              Save Notes
                                            </button>
                                            <button
                                              type="button"
                                              className="px-5 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                                              onClick={() => setEditingNotesKey(null)}
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="space-y-3">
                                          {notesByChapter[key] ? (
                                            <div>
                                              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
                                                {notesByChapter[key]}
                                              </div>
                                              <button
                                                type="button"
                                                className="mt-4 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                                                onClick={() => setEditingNotesKey(key)}
                                              >
                                                Edit Notes
                                              </button>
                                            </div>
                                          ) : (
                                            <div className="text-center py-8 text-gray-500">
                                              <p className="text-sm">No notes yet. Click "Generate with AI" or add notes manually.</p>
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </Collapsible>
                                </div>
                                <div className="rounded-lg bg-gradient-to-b from-gray-50 to-white p-4 border border-slate-200">
                                  {uploaded ? (
                                    <video src={uploaded.url} controls className="w-full max-w-2xl rounded-lg shadow-md" />
                                  ) : (
                                    <div className="text-center py-12 text-gray-500">
                                      <p className="text-sm">No chapter video uploaded yet</p>
                                    </div>
                                  )}
                                </div>

                                <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
                                  <div className="flex items-center justify-between px-5 py-3 bg-gradient-to-r from-slate-50 to-blue-50">
                                    <div className="font-semibold text-gray-900">Topics</div>
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => startAddTopic(key)}
                                        className="px-4 py-2 text-sm font-medium rounded-lg border border-green-300 bg-green-50 text-green-700 hover:bg-green-100 transition-colors duration-200"
                                      >
                                        Add Topic
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => toggleTopicsList(key)}
                                        className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                                      >
                                        {openTopicsKeys.has(key) ? 'Hide' : 'Show'}
                                      </button>
                                    </div>
                                  </div>
                                  <Collapsible open={openTopicsKeys.has(key)}>
                                    <div className="px-3 pb-3 space-y-3">
                                      {/* Add Topic form */}
                                      {topicFormByChapter[key] && (
                                        <div
                                          className="p-3 bg-white rounded-md border"
                                          ref={(el) => {
                                            if (el) topicFormRefs.current[key] = el;
                                          }}
                                        >
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div>
                                              <label className="text-xs text-gray-600">Topic name</label>
                                              <input
                                                type="text"
                                                className="mt-1 w-full rounded border px-2 py-1 text-sm"
                                                value={topicFormByChapter[key].name}
                                                onChange={(e) => updateTopicForm(key, { name: e.target.value })}
                                                placeholder="e.g., Refraction Basics"
                                              />
                                            </div>
                                            <div>
                                              <label className="text-xs text-gray-600">Upload video</label>
                                              <input
                                                type="file"
                                                accept="video/*"
                                                className="mt-1 block w-full text-sm"
                                                onChange={(e) => updateTopicForm(key, { file: e.target.files?.[0] || null })}
                                              />
                                            </div>
                                            <div className="md:col-span-2">
                                              <label className="text-xs text-gray-600">Description</label>
                                              <textarea
                                                rows={3}
                                                className="mt-1 w-full rounded border px-2 py-1 text-sm"
                                                value={topicFormByChapter[key].description}
                                                onChange={(e) => updateTopicForm(key, { description: e.target.value })}
                                                placeholder="Short description for this topic"
                                              />
                                            </div>
                                          </div>
                                          <div className="mt-3 flex items-center gap-2">
                                            <button
                                              type="button"
                                              className="px-3 py-1 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700"
                                              onClick={() => submitTopic(course.id, chapter, key)}
                                            >
                                              Upload
                                            </button>
                                            <button
                                              type="button"
                                              className="px-3 py-1 text-sm rounded-md border bg-white hover:bg-gray-50"
                                              onClick={() => setTopicFormByChapter((prev) => ({ ...prev, [key]: undefined }))}
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        </div>
                                      )}

                                      {/* Topics list */}
                                      {(topicsByChapter[key] || []).length === 0 ? (
                                        <div className="text-sm text-gray-500">No topics added yet.</div>
                                      ) : (
                                        <div className="space-y-3">
                                          {(topicsByChapter[key] || []).map((t) => {
                                            const tKey = `${course.id}:${chapter}:${keyify(t.name)}`;
                                            const tUpload = uploads[tKey];
                                            return (
                                              <div key={tKey} className="bg-white rounded-md border p-3">
                                                <div className="flex items-start justify-between gap-3">
                                                  <div>
                                                    <div className="font-medium text-gray-900">{t.name}</div>
                                                    {t.description && (
                                                      <div className="text-sm text-gray-600">{t.description}</div>
                                                    )}
                                                  </div>
                                                  <label className="inline-flex items-center">
                                                    <input
                                                      type="file"
                                                      accept="video/*"
                                                      className="hidden"
                                                      onChange={async (e) => {
                                                        const file = e.target.files?.[0];
                                                        if (!file) return;
                                                        await saveVideo(tKey, file);
                                                        const res = await getVideoUrl(tKey);
                                                        setUploads((prev) => ({ ...prev, [tKey]: res || { url: undefined, name: file.name } }));
                                                      }}
                                                    />
                                                    <span className="px-3 py-1 text-sm rounded-md border bg-gray-50 hover:bg-gray-100 cursor-pointer">
                                                      Upload
                                                    </span>
                                                  </label>
                                                </div>
                                                <div className="mt-2">
                                                  {tUpload ? (
                                                    <video src={tUpload.url} controls className="w-full max-w-2xl rounded" />
                                                  ) : (
                                                    <div className="text-sm text-gray-500">No video uploaded for this topic.</div>
                                                  )}
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  </Collapsible>
                                </div>
                              </div>
                            </Collapsible>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Collapsible>
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
}


