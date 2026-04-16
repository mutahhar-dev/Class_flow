export const mockStudent = {
  id: 'stu-1',
  name: 'Ali Khan',
  email: 'ali.khan@example.com',
  level: "O' Levels",
  board: 'Cambridge',
  registeredCourses: [
    { id: 'c1', name: 'Physics 5090', progress: 64 },
    { id: 'c2', name: 'Mathematics 4024', progress: 38 },
    { id: 'c3', name: 'Chemistry 5070', progress: 85 }
  ],
  completedCourses: [{ id: 'c4', name: 'Computer Science 2210', grade: 'A*' }]
};

export const mockCourses = [
  {
    id: 'c1',
    title: 'Physics 5090 – Waves & Optics',
    category: 'Physics',
    level: "O' Levels",
    progress: 64,
    topics: [
      'Wave properties',
      'Reflection & refraction',
      'Lenses',
      'Light & colour'
    ],
    lectures: [
      {
        id: 'l1',
        title: 'Introduction to Waves',
        duration: '18 min',
        chapter: 'Chapter 1',
        summary:
          'Covers wavelength, frequency, amplitude and wave speed with real-world examples.',
        aiSummary:
          'Waves transfer energy without transferring matter. Key formula: v = fλ. Distinguish between transverse and longitudinal waves.',
        quiz: {
          id: 'q1',
          questionsCount: 6,
          lastScore: 83
        }
      },
      {
        id: 'l2',
        title: 'Refraction & Snell’s Law',
        duration: '24 min',
        chapter: 'Chapter 1',
        summary:
          'Explains how light bends between media, with worked examples using Snell’s Law.',
        aiSummary:
          'Refraction occurs due to change in wave speed between media. Core relation: n1 sin θ1 = n2 sin θ2. Remember critical angle and total internal reflection.',
        quiz: {
          id: 'q2',
          questionsCount: 8,
          lastScore: 62
        }
      }
    ],
    teacherNotes: [
      {
        id: 'tn1',
        type: 'pdf',
        title: 'Summary Notes – Waves & Optics',
        link: '#'
      },
      {
        id: 'tn2',
        type: 'link',
        title: 'PhET Simulation – Bending Light',
        link: '#'
      }
    ]
  },
  {
    id: 'c2',
    title: 'Mathematics 4024 – Algebra Essentials',
    category: 'Mathematics',
    level: "O' Levels",
    progress: 38,
    topics: ['Linear equations', 'Simultaneous equations', 'Quadratics'],
    lectures: [],
    teacherNotes: []
  },
  {
    id: 'c3',
    title: 'Chemistry 5070 – Bonding & Structure',
    category: 'Chemistry',
    level: "O' Levels",
    progress: 85,
    topics: ['Ionic bonding', 'Covalent bonding', 'Giant structures'],
    lectures: [],
    teacherNotes: []
  }
];

export const mockStudentProgress = {
  overall: 72,
  quizzesTaken: 18,
  avgQuizScore: 79,
  completedLectures: 24,
  weakTopics: [
    { topic: 'Total internal reflection', course: 'Physics 5090', severity: 'medium' },
    { topic: 'Simultaneous linear equations', course: 'Mathematics 4024', severity: 'high' }
  ],
  quizResults: [
    {
      id: 'qr1',
      course: 'Physics 5090',
      lecture: 'Refraction & Snell’s Law',
      score: 62,
      mastery: 'Developing'
    },
    {
      id: 'qr2',
      course: 'Mathematics 4024',
      lecture: 'Linear Equations Basics',
      score: 88,
      mastery: 'Strong'
    }
  ]
};

export const mockTeacher = {
  id: 't1',
  name: 'Sir Ahmed Raza',
  email: 'ahmed.raza@example.com',
  subjects: ['Physics 5090', 'Mathematics 4024'],
  courses: [
    {
      id: 'tc1',
      name: 'Physics 5090 – Complete Course',
      enrolled: 42,
      avgScore: 76,
      completion: 54
    },
    {
      id: 'tc2',
      name: 'Mathematics 4024 – Core Algebra',
      enrolled: 35,
      avgScore: 69,
      completion: 31
    }
  ]
};

export const mockTeacherStudents = [
  {
    id: 's1',
    name: 'Ayesha Khan',
    course: 'Physics 5090',
    overall: 72,
    weakTopics: ['TIR', 'Lens formula'],
    lastQuizScore: 62
  },
  {
    id: 's2',
    name: 'Hassan Ali',
    course: 'Mathematics 4024',
    overall: 81,
    weakTopics: ['Completing the square'],
    lastQuizScore: 74
  }
];

export const mockAdminStats = {
  totalStudents: 128,
  totalTeachers: 9,
  totalCourses: 14,
  activeCourses: 11
};

export const mockAdminCourses = [
  { id: 'ac1', name: 'Physics 5090 – Complete Course', teacher: 'Ahmed Raza', students: 42 },
  { id: 'ac2', name: 'Mathematics 4024 – Core Algebra', teacher: 'Ahmed Raza', students: 35 },
  { id: 'ac3', name: 'Chemistry 5070 – Full Syllabus', teacher: 'Dr. Sara Imran', students: 27 }
];


