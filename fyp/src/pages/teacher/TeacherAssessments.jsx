import React from 'react';

export default function TeacherAssessments() {
  return (
    <div>
      <div className="page-header">
        <div className="page-title-block">
          <div className="page-title">Quizzes & Exams</div>
          <div className="page-subtitle">
            Configure AI-based quizzes and teacher-submitted exams with deadlines.
          </div>
        </div>
      </div>

      <div className="two-column">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Quiz Configuration (mock)</div>
          </div>
          <p className="muted">
            In the real application, this section would let you choose a lecture transcript and
            generate MCQs using the LLM, with manual review.
          </p>
          <ul className="list-plain">
            <li>• Select lecture or chapter.</li>
            <li>• Generate quiz using transcript segments.</li>
            <li>• Review and edit questions before publishing.</li>
            <li>• Set quiz as mandatory before next lecture.</li>
          </ul>
          <button type="button" className="btn btn-outline">
            Generate quiz (demo)
          </button>
        </div>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Exam Scheduling (mock)</div>
          </div>
          <p className="muted">
            Upload exam papers, set availability windows and duration, and link them to courses.
          </p>
          <button type="button" className="btn btn-outline">
            Create exam (demo)
          </button>
        </div>
      </div>
    </div>
  );
}


