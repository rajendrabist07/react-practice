import { BookCodeIcon, PlayLabIcon } from './Icons';
import Tier1Lab from './labs/Tier1Labs';
import Tier2Lab from './labs/Tier2Labs';
import Tier3Lab from './labs/Tier3Labs';
import Tier4Lab from './labs/Tier4Labs';
import ChallengePanel from './ChallengePanel';

function renderPlayground(lesson) {
  switch (lesson.tierId) {
    case 'tier-1':
      return <Tier1Lab lessonId={lesson.id} />;
    case 'tier-2':
      return <Tier2Lab lessonId={lesson.id} />;
    case 'tier-3':
      return <Tier3Lab lessonId={lesson.id} />;
    case 'tier-4':
      return <Tier4Lab lessonId={lesson.id} />;
    default:
      return null;
  }
}

/**
 * Main lesson studio displaying:
 * 1. Plain-English Mental Model & Clean Code Note
 * 2. Live Interactive Playground
 * 3. Practice Challenge with automated validation
 */
export default function LessonWorkspace({
  tier,
  lesson,
  isCompleted,
  onCompleteLesson,
  onNextLesson,
  hasNextLesson,
}) {
  return (
    <div className="lesson-workspace">
      <header className="lesson-header">
        <div>
          <div className="hero-eyebrow">
            <span className="badge badge-neutral">{tier.code}</span>
            <span>{tier.title}</span>
            <span>//</span>
            <span className="tabular-nums">{lesson.points} PTS</span>
          </div>
          <h1 className="hero-title">{lesson.title}</h1>
          <p className="hero-subtitle">{lesson.subtitle}</p>
        </div>

        {hasNextLesson && (
          <button type="button" onClick={onNextLesson} className="btn btn-sm">
            Next Module -&gt;
          </button>
        )}
      </header>

      {/* 1. Plain-English Mental Model & Clean Code Note */}
      <section className="workbench-card" aria-labelledby="mental-model-heading">
        <div className="workbench-card-header">
          <div className="workbench-card-title">
            <BookCodeIcon size={15} />
            <h2 id="mental-model-heading">Mental Model &amp; Clean Code Note</h2>
          </div>
        </div>
        <div className="workbench-card-body">
          <p className="mental-model-text">{lesson.mentalModel}</p>
          <pre className="code-block">{lesson.codeNote}</pre>
        </div>
      </section>

      {/* 2. Live Interactive Playground */}
      <section className="workbench-card" aria-labelledby="playground-heading">
        <div className="workbench-card-header">
          <div className="workbench-card-title">
            <PlayLabIcon size={15} />
            <h2 id="playground-heading">Live Interactive Playground</h2>
          </div>
          <span className="badge badge-emerald">LIVE RUNTIME</span>
        </div>
        <div className="workbench-card-body">{renderPlayground(lesson)}</div>
      </section>

      {/* 3. Real Practice Challenge with Automated Validation */}
      <ChallengePanel
        lesson={lesson}
        isCompleted={isCompleted}
        onComplete={onCompleteLesson}
      />
    </div>
  );
}
