import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';
import { CURRICULUM_LESSONS, CURRICULUM_TIERS } from './data/reactCurriculum';
import Header from './components/curriculum/Header';
import TierSidebar from './components/curriculum/TierSidebar';
import LessonWorkspace from './components/curriculum/LessonWorkspace';
import { ArrowUpRightIcon, BrandHexIcon } from './components/curriculum/Icons';

const STORAGE_KEY = 'react_0_to_100_completed';

export default function App() {
  const [activeLessonId, setActiveLessonId] = useState(CURRICULUM_LESSONS[0].id);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedIds]);

  const handleCompleteLesson = useCallback((lessonId) => {
    setCompletedIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
  }, []);

  const activeIndex = useMemo(
    () => CURRICULUM_LESSONS.findIndex((l) => l.id === activeLessonId),
    [activeLessonId]
  );

  const activeLesson = CURRICULUM_LESSONS[activeIndex] || CURRICULUM_LESSONS[0];
  const activeTier = useMemo(
    () => CURRICULUM_TIERS.find((t) => t.id === activeLesson.tierId) || CURRICULUM_TIERS[0],
    [activeLesson.tierId]
  );

  const masteryScore = useMemo(
    () =>
      CURRICULUM_LESSONS.reduce(
        (sum, lesson) => (completedIds.includes(lesson.id) ? sum + lesson.points : sum),
        0
      ),
    [completedIds]
  );

  const hasNextLesson = activeIndex >= 0 && activeIndex < CURRICULUM_LESSONS.length - 1;

  const handleNextLesson = useCallback(() => {
    if (hasNextLesson) {
      setActiveLessonId(CURRICULUM_LESSONS[activeIndex + 1].id);
    }
  }, [activeIndex, hasNextLesson]);

  return (
    <div className="app-shell">
      <Header
        masteryScore={masteryScore}
        completedCount={completedIds.length}
        totalCount={CURRICULUM_LESSONS.length}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
      />

      <main className="container main-content">
        <div className="workbench-layout">
          <TierSidebar
            tiers={CURRICULUM_TIERS}
            lessons={CURRICULUM_LESSONS}
            activeLessonId={activeLesson.id}
            completedIds={completedIds}
            onSelectLesson={setActiveLessonId}
            isMobileOpen={isMobileMenuOpen}
            onCloseMobile={() => setIsMobileMenuOpen(false)}
          />

          <LessonWorkspace
            tier={activeTier}
            lesson={activeLesson}
            isCompleted={completedIds.includes(activeLesson.id)}
            onCompleteLesson={handleCompleteLesson}
            onNextLesson={handleNextLesson}
            hasNextLesson={hasNextLesson}
          />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-left">
            <BrandHexIcon size={14} />
            <span className="font-mono">React 0-to-100 Mastery Workbench</span>
            <span>|</span>
            <span>Copyright 2026 rajendrabist07</span>
          </div>

          <div className="footer-links">
            <span className="badge badge-neutral tabular-nums">
              SCORE: {masteryScore}/100
            </span>
            <a
              href="https://github.com/rajendrabist07/react-practice"
              target="_blank"
              rel="noreferrer"
              className="footer-link font-mono"
            >
              <span>rajendrabist07/React</span>
              <ArrowUpRightIcon size={12} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
