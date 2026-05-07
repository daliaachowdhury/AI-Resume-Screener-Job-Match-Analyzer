'use client';

import { useMemo, useState } from 'react';

type AnalysisResult = {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  recommendations: string[];
  breakdown: {
    coverageScore: number;
    impactScore: number;
    experienceScore: number;
    experienceLevel: string;
    jobLevel: string;
  };
  matchQuality: string;
};

const demoResume = `Product-minded frontend engineer with 6 years of experience building React and Next.js applications. Led migration to TypeScript, improved conversion by 18%, and shipped customer-facing dashboards. Designed REST APIs, optimized performance reducing load time by 40%, and collaborated with design teams to launch scalable features. Mentored 3 junior developers and architected data visualization system handling 10M requests/day.`;

const demoJob = `We are hiring a Senior Frontend Engineer to build analytics-rich web applications in React, Next.js, and TypeScript. Lead technical design, own product launches, partner with backend API teams, and use data-driven experimentation to raise conversion. Must have 5+ years experience with React, strong communication skills, and track record shipping products.`;

export default function Home() {
  const [resumeText, setResumeText] = useState(demoResume);
  const [jobDescription, setJobDescription] = useState(demoJob);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const scoreTone = useMemo(() => {
    if (!analysis) return 'Neutral';
    return analysis.matchQuality;
  }, [analysis]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, isResume: boolean) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setError('');
      const text = await file.text();
      
      if (isResume) {
        setResumeText(text);
      } else {
        setJobDescription(text);
      }
    } catch (err) {
      setError(`Failed to read file: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const runAnalysis = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ resumeText, jobDescription })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? 'Analysis failed.');
      }

      setAnalysis(payload as AnalysisResult);
    } catch (caughtError) {
      setAnalysis(null);
      setError(caughtError instanceof Error ? caughtError.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = useMemo(() => {
    if (!analysis) return '#94a3b8';
    if (analysis.score >= 80) return '#66E3B4';
    if (analysis.score >= 60) return '#89A6FF';
    if (analysis.score >= 40) return '#ffc973';
    return '#ff9999';
  }, [analysis]);

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <p className="eyebrow">AI Resume Screener</p>
          <h1>Match resumes to jobs with intelligent analysis.</h1>
          <p className="lede">
            Compare resumes and job descriptions to identify skill gaps, experience alignment, and surface actionable improvements instantly.
          </p>
        </div>

        <div className="score-card" style={{ borderColor: scoreColor + '40', background: `linear-gradient(180deg, rgba(13, 22, 41, 0.94), rgba(13, 22, 41, 0.8))` }}>
          <span className="score-label">Match Score</span>
          <strong style={{ color: scoreColor }}>{analysis ? `${analysis.score}` : '--'}</strong>
          <p>{analysis ? `${analysis.matchQuality} fit` : 'Upload or paste to analyze'}</p>
        </div>
      </section>

      <section className="grid">
        <div className="panel">
          <div className="label-with-upload">
            <label htmlFor="resumeText">Resume</label>
            <input
              type="file"
              accept=".txt,.pdf"
              onChange={(e) => handleFileUpload(e, true)}
              style={{ fontSize: '0.85rem', cursor: 'pointer' }}
              title="Upload TXT or PDF resume"
            />
          </div>
          <textarea
            id="resumeText"
            value={resumeText}
            onChange={(event) => setResumeText(event.target.value)}
            placeholder="Paste resume text or upload a file"
          />
        </div>

        <div className="panel">
          <div className="label-with-upload">
            <label htmlFor="jobDescription">Job Description</label>
            <input
              type="file"
              accept=".txt,.pdf"
              onChange={(e) => handleFileUpload(e, false)}
              style={{ fontSize: '0.85rem', cursor: 'pointer' }}
              title="Upload TXT or PDF job description"
            />
          </div>
          <textarea
            id="jobDescription"
            value={jobDescription}
            onChange={(event) => setJobDescription(event.target.value)}
            placeholder="Paste job description or upload a file"
          />
        </div>
      </section>

      <div className="actions">
        <button type="button" onClick={runAnalysis} disabled={loading}>
          {loading ? 'Analyzing...' : 'Analyze Match'}
        </button>
        <button type="button" className="secondary" onClick={() => { setResumeText(demoResume); setJobDescription(demoJob); setAnalysis(null); setError(''); }}>
          Reset Demo
        </button>
      </div>

      {error ? <p className="error">{error}</p> : null}

      {analysis ? (
        <section className="results">
          <article className="panel result-block">
            <h2>Skill Match</h2>
            <div className="tag-row">
              {analysis.matchedSkills.map((skill) => (
                <span key={skill} className="tag success">
                  ✓ {skill}
                </span>
              ))}
              {analysis.matchedSkills.length === 0 ? <span className="muted">No direct matches found</span> : null}
            </div>
          </article>

          <article className="panel result-block">
            <h2>Skill Gaps</h2>
            <div className="tag-row">
              {analysis.missingSkills.map((skill) => (
                <span key={skill} className="tag warning">
                  ✕ {skill}
                </span>
              ))}
              {analysis.missingSkills.length === 0 ? <span className="muted">No obvious gaps detected</span> : null}
            </div>
          </article>

          <article className="panel result-block">
            <h2>Strengths</h2>
            <ul>
              {analysis.strengths.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="panel result-block">
            <h2>Recommendations</h2>
            <ul>
              {analysis.recommendations.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="panel result-block breakdown">
            <h2>Analysis Breakdown</h2>
            <div className="meter-grid">
              <div>
                <span>Skill Coverage</span>
                <strong>{analysis.breakdown.coverageScore}%</strong>
              </div>
              <div>
                <span>Impact Score</span>
                <strong>{analysis.breakdown.impactScore}%</strong>
              </div>
              <div>
                <span>Experience Fit</span>
                <strong>{analysis.breakdown.experienceScore}%</strong>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <span>Your Level vs Role</span>
                <strong>{analysis.breakdown.experienceLevel} → {analysis.breakdown.jobLevel}</strong>
              </div>
            </div>
          </article>
        </section>
      ) : null}
    </main>
  );
}
