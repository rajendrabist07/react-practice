import { useEffect, useState } from 'react';
import { CheckCircleIcon, CircleDotIcon, RefreshIcon, TerminalCheckIcon } from './Icons';

/**
 * Interactive practice challenge editor with automated validation assertions.
 * Awards mastery points when all assertions pass.
 */
export default function ChallengePanel({ lesson, isCompleted, onComplete }) {
  const [code, setCode] = useState(lesson.challenge.starterCode);
  const [results, setResults] = useState(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setCode(lesson.challenge.starterCode);
    setResults(null);
    setShowHint(false);
  }, [lesson.id, lesson.challenge.starterCode]);

  const handleRunTests = () => {
    const evaluated = lesson.challenge.tests.map((test) => ({
      id: test.id,
      label: test.label,
      passed: Boolean(test.validate(code)),
    }));
    setResults(evaluated);
    if (evaluated.every((r) => r.passed)) {
      onComplete(lesson.id);
    }
  };

  const handleReset = () => {
    setCode(lesson.challenge.starterCode);
    setResults(null);
  };

  const allPassed = results !== null && results.every((r) => r.passed);

  return (
    <section className="workbench-card" aria-labelledby="challenge-heading">
      <div className="workbench-card-header">
        <div className="workbench-card-title">
          <TerminalCheckIcon size={15} />
          <h3 id="challenge-heading">Practice Challenge</h3>
          <span className="badge badge-neutral tabular-nums">+{lesson.points} PTS</span>
        </div>

        <div className="lab-btn-row">
          {isCompleted && (
            <span className="badge badge-emerald">
              <CheckCircleIcon size={12} />
              MASTERED
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="btn btn-ghost btn-sm"
          >
            {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>
          <button type="button" onClick={handleReset} className="btn btn-sm">
            <RefreshIcon size={13} />
            <span>Reset</span>
          </button>
          <button type="button" onClick={handleRunTests} className="btn btn-primary btn-sm">
            Run Validation
          </button>
        </div>
      </div>

      <div className="workbench-card-body">
        <p className="lab-hint">{lesson.challenge.prompt}</p>

        {showHint && (
          <div className="hint-banner">
            <span className="font-mono">HINT:</span> {lesson.challenge.hint}
          </div>
        )}

        <textarea
          className="code-editor"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          rows={8}
          aria-label="Challenge code editor"
        />

        {results && (
          <div className="validation-results" role="status">
            <div className="field-label">
              <span>AUTOMATED ASSERTIONS</span>
              <span className={`badge ${allPassed ? 'badge-emerald' : 'badge-amber'}`}>
                {results.filter((r) => r.passed).length}/{results.length} PASSED
              </span>
            </div>
            <div className="lab-list">
              {results.map((res) => (
                <div key={res.id} className="validation-row">
                  {res.passed ? (
                    <CheckCircleIcon size={14} className="text-emerald" />
                  ) : (
                    <CircleDotIcon size={14} className="text-rose" />
                  )}
                  <span className={res.passed ? 'text-emerald' : 'text-rose'}>
                    {res.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
