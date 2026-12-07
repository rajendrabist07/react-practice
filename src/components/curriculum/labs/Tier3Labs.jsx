import React, { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangleIcon, RefreshIcon } from '../Icons';

/**
 * Lab 3.1: Context API & State Scaling
 */
const ThemeValueContext = createContext('dark');
const DispatchContext = createContext(() => {});

const UnmemoizedConsumer = memo(function UnmemoizedConsumer({ label, tick }) {
  const renders = useRef(0);
  renders.current += 1;
  return (
    <div className="lab-row-card">
      <span className="lab-row-title">{label}</span>
      <span className="badge badge-amber tabular-nums">tick={tick}</span>
      <span className="badge badge-neutral tabular-nums">RENDERS: {renders.current}</span>
    </div>
  );
});

const ScopedDispatchConsumer = memo(function ScopedDispatchConsumer() {
  const toggle = useContext(DispatchContext);
  const renders = useRef(0);
  renders.current += 1;
  return (
    <div className="lab-row-card">
      <span className="lab-row-title">Scoped Dispatch Consumer</span>
      <button type="button" onClick={toggle} className="btn btn-sm">
        Toggle Theme
      </button>
      <span className="badge badge-emerald tabular-nums">RENDERS: {renders.current}</span>
    </div>
  );
});

function ContextScalingLab() {
  const [theme, setTheme] = useState('dark');
  const [parentTick, setParentTick] = useState(0);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'high-contrast' : 'dark'));
  }, []);

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <div className="lab-btn-row">
          <button
            type="button"
            onClick={() => setParentTick((t) => t + 1)}
            className="btn btn-primary btn-sm"
          >
            Trigger Parent State ({parentTick})
          </button>
        </div>
        <span className="badge badge-neutral font-mono">THEME: {theme}</span>
      </div>

      <ThemeValueContext.Provider value={theme}>
        <DispatchContext.Provider value={toggleTheme}>
          <div className="lab-list">
            <UnmemoizedConsumer label="Prop-Driven Consumer (re-renders on tick)" tick={parentTick} />
            <ScopedDispatchConsumer />
          </div>
        </DispatchContext.Provider>
      </ThemeValueContext.Provider>
    </div>
  );
}

/**
 * Lab 3.2: Custom Hooks Engineering (useDebounce + useLocalStorage)
 */
function useDebounce(value, delayMs) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

function useLocalStorageState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted contexts
    }
  }, [key, state]);

  return [state, setState];
}

function CustomHooksLab() {
  const [rawQuery, setRawQuery] = useState('useTransition');
  const debouncedQuery = useDebounce(rawQuery, 350);
  const [persistedMode, setPersistedMode] = useLocalStorageState('syscore_hook_mode', 'strict');

  return (
    <div className="lab-stack">
      <div className="lab-grid-2">
        <div className="lab-field">
          <label htmlFor="debounce-input" className="field-label">
            <span>useDebounce(value, 350ms)</span>
            <span className="cell-mono">RAW LEN: {rawQuery.length}</span>
          </label>
          <input
            id="debounce-input"
            type="text"
            className="text-input"
            value={rawQuery}
            onChange={(e) => setRawQuery(e.target.value)}
          />
        </div>

        <div className="lab-field">
          <span className="field-label">
            <span>useLocalStorage(&apos;syscore_hook_mode&apos;)</span>
          </span>
          <div className="segmented-group">
            {['strict', 'concurrent', 'legacy'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPersistedMode(mode)}
                className={`segmented-btn ${persistedMode === mode ? 'is-active' : ''}`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      <pre className="code-block">
        {JSON.stringify(
          {
            immediateValue: rawQuery,
            debouncedValue: debouncedQuery,
            persistedStorageMode: persistedMode,
          },
          null,
          2
        )}
      </pre>
    </div>
  );
}

/**
 * Lab 3.3: Performance Optimization (React.memo + useMemo + useCallback)
 */
function UnmemoizedChild({ onPing }) {
  const renders = useRef(0);
  renders.current += 1;
  return (
    <div className="lab-row-card">
      <span className="lab-row-title">Unmemoized Child</span>
      <button type="button" onClick={onPing} className="btn btn-sm">
        Ping
      </button>
      <span className="badge badge-rose tabular-nums">RENDERS: {renders.current}</span>
    </div>
  );
}

const MemoizedChild = memo(function MemoizedChild({ onPing }) {
  const renders = useRef(0);
  renders.current += 1;
  return (
    <div className="lab-row-card">
      <span className="lab-row-title">React.memo + useCallback Child</span>
      <button type="button" onClick={onPing} className="btn btn-sm">
        Ping
      </button>
      <span className="badge badge-emerald tabular-nums">RENDERS: {renders.current}</span>
    </div>
  );
});

function PerformanceMemoLab() {
  const [counter, setCounter] = useState(0);
  const [pings, setPings] = useState(0);

  const unstablePing = () => setPings((p) => p + 1);
  const stablePing = useCallback(() => setPings((p) => p + 1), []);

  const derivedSum = useMemo(() => {
    let total = 0;
    for (let i = 1; i <= 500; i += 1) total += i;
    return total + pings;
  }, [pings]);

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <button
          type="button"
          onClick={() => setCounter((c) => c + 1)}
          className="btn btn-primary btn-sm"
        >
          Re-render Parent ({counter})
        </button>
        <span className="badge badge-neutral tabular-nums">
          useMemo Sum: {derivedSum}
        </span>
      </div>

      <div className="lab-list">
        <UnmemoizedChild onPing={unstablePing} />
        <MemoizedChild onPing={stablePing} />
      </div>
    </div>
  );
}

/**
 * Lab 3.4: Error Boundaries & Resilience
 */
class LabErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected render failure' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="lab-surface-box lab-error-box">
          <div className="lab-toolbar">
            <span className="badge badge-rose">
              <AlertTriangleIcon size={13} />
              BOUNDARY CAUGHT CRASH
            </span>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                this.props.onRecover();
              }}
              className="btn btn-primary btn-sm"
            >
              <RefreshIcon size={13} />
              <span>Recover Subtree</span>
            </button>
          </div>
          <p className="cell-mono">{this.state.errorMessage}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function CrashableWidget({ shouldCrash, onTriggerCrash }) {
  if (shouldCrash) {
    throw new Error('ERR_RENDER_INVARIANT: Null telemetry frame dereferenced.');
  }
  return (
    <div className="lab-row-card">
      <span className="badge badge-emerald">SUBTREE HEALTHY</span>
      <span className="lab-row-title">Isolated Worker Panel</span>
      <button type="button" onClick={onTriggerCrash} className="btn btn-sm">
        Trigger Component Crash
      </button>
    </div>
  );
}

function ErrorBoundaryLab() {
  const [shouldCrash, setShouldCrash] = useState(false);

  return (
    <div className="lab-stack">
      <LabErrorBoundary onRecover={() => setShouldCrash(false)}>
        <CrashableWidget
          shouldCrash={shouldCrash}
          onTriggerCrash={() => setShouldCrash(true)}
        />
      </LabErrorBoundary>
    </div>
  );
}

export default function Tier3Lab({ lessonId }) {
  switch (lessonId) {
    case 'context-scaling':
      return <ContextScalingLab />;
    case 'custom-hooks':
      return <CustomHooksLab />;
    case 'performance-memo':
      return <PerformanceMemoLab />;
    case 'error-boundaries':
      return <ErrorBoundaryLab />;
    default:
      return null;
  }
}
