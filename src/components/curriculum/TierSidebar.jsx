import { memo } from 'react';
import { CheckCircleIcon, ChevronRightIcon, CircleDotIcon } from './Icons';

/**
 * 4-Tier progressive curriculum navigator with completion indicators.
 */
function TierSidebar({
  tiers,
  lessons,
  activeLessonId,
  completedIds,
  onSelectLesson,
  isMobileOpen,
  onCloseMobile,
}) {
  return (
    <aside
      className={`curriculum-sidebar ${isMobileOpen ? 'is-open' : ''}`}
      aria-label="React 0 to 100 Curriculum"
    >
      <div className="sidebar-scroll">
        {tiers.map((tier) => {
          const tierLessons = lessons.filter((l) => l.tierId === tier.id);
          const tierDone = tierLessons.filter((l) => completedIds.includes(l.id)).length;

          return (
            <div key={tier.id} className="tier-group">
              <div className="tier-header">
                <div className="tier-meta">
                  <span className="tier-code">{tier.code}</span>
                  <span className="tier-range">{tier.range}</span>
                </div>
                <span className="badge badge-neutral tabular-nums">
                  {tierDone}/{tierLessons.length}
                </span>
              </div>
              <div className="tier-title">{tier.title}</div>

              <div className="tier-lesson-list">
                {tierLessons.map((lesson) => {
                  const isActive = lesson.id === activeLessonId;
                  const isDone = completedIds.includes(lesson.id);

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        onSelectLesson(lesson.id);
                        onCloseMobile();
                      }}
                      className={`lesson-nav-btn ${isActive ? 'is-active' : ''}`}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <span className="lesson-nav-left">
                        {isDone ? (
                          <CheckCircleIcon size={14} className="text-emerald" />
                        ) : (
                          <CircleDotIcon size={14} className="text-muted" />
                        )}
                        <span className="lesson-nav-label">{lesson.title}</span>
                      </span>
                      <span className="lesson-nav-pts">
                        {lesson.points}p
                        {isActive && <ChevronRightIcon size={12} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

export default memo(TierSidebar);
