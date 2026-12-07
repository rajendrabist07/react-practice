import { useEffect, useReducer, useRef, useState } from 'react';

/**
 * Lab 2.1: useState & Immutable Updates
 */
function ImmutabilityLab() {
  const [items, setItems] = useState(['edge-iad-01', 'edge-sfo-02']);
  const [count, setCount] = useState(0);
  const [statusMsg, setStatusMsg] = useState('Ready to test state updates.');

  const handleMutateBug = () => {
    items.push(`mutated-${items.length + 1}`);
    setItems(items);
    setStatusMsg('Mutated array in place: Object.is(prev, next) === true (React skipped re-render).');
  };

  const handleImmutableFix = () => {
    setItems((prev) => [...prev, `node-${prev.length + 1}`]);
    setStatusMsg('Returned new array reference via spread [...prev, nextItem].');
  };

  const handleBatchedIncrement = () => {
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
  };

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <div className="lab-btn-row">
          <button type="button" onClick={handleMutateBug} className="btn btn-sm">
            Mutate In-Place (Bug)
          </button>
          <button type="button" onClick={handleImmutableFix} className="btn btn-primary btn-sm">
            Immutable Spread (Fix)
          </button>
        </div>
        <button type="button" onClick={handleBatchedIncrement} className="btn btn-sm">
          Functional +2 ({count})
        </button>
      </div>

      <div className="lab-surface-box">
        <div className="field-label">
          <span>STATE DIAGNOSTIC</span>
          <span className="badge badge-neutral">LEN: {items.length}</span>
        </div>
        <p className="lab-hint">{statusMsg}</p>
        <pre className="code-block">{JSON.stringify(items, null, 2)}</pre>
      </div>
    </div>
  );
}

/**
 * Lab 2.2: useEffect & Lifecycle Synchronization
 */
function EffectLifecycleLab() {
  const [intervalMs, setIntervalMs] = useState(1500);
  const [isSubscribed, setIsSubscribed] = useState(true);
  const [traceLogs, setTraceLogs] = useState([]);

  useEffect(() => {
    if (!isSubscribed) return undefined;

    const pushLog = (msg) => {
      const ts = new Date().toISOString().slice(11, 19);
      setTraceLogs((prev) => [`[${ts}] ${msg}`, ...prev].slice(0, 6));
    };

    pushLog(`MOUNT / EFFECT RUN (interval=${intervalMs}ms)`);
    const timer = setInterval(() => {
      pushLog(`TICK heartbeat (${intervalMs}ms)`);
    }, intervalMs);

    return () => {
      clearInterval(timer);
      pushLog(`CLEANUP clearInterval (interval=${intervalMs}ms)`);
    };
  }, [intervalMs, isSubscribed]);

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <div className="segmented-group">
          {[1000, 1500, 3000].map((ms) => (
            <button
              key={ms}
              type="button"
              onClick={() => setIntervalMs(ms)}
              className={`segmented-btn ${intervalMs === ms ? 'is-active' : ''}`}
            >
              {ms}ms
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsSubscribed((prev) => !prev)}
          className={`btn btn-sm ${isSubscribed ? '' : 'btn-primary'}`}
        >
          {isSubscribed ? 'Unmount Effect' : 'Mount Effect'}
        </button>
      </div>

      <pre className="code-block">
        {traceLogs.length > 0 ? traceLogs.join('\n') : 'Effect unmounted. Click Mount Effect to start trace.'}
      </pre>
    </div>
  );
}

/**
 * Lab 2.3: useRef & DOM Escapes
 */
function RefEscapeLab() {
  const inputRef = useRef(null);
  const renderCountRef = useRef(0);
  const timerRef = useRef(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);

  renderCountRef.current += 1;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const toggleStopwatch = () => {
    if (running) {
      clearInterval(timerRef.current);
      timerRef.current = null;
      setRunning(false);
    } else {
      const startAt = Date.now() - elapsedMs;
      timerRef.current = setInterval(() => {
        setElapsedMs(Date.now() - startAt);
      }, 50);
      setRunning(true);
    }
  };

  const resetStopwatch = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setRunning(false);
    setElapsedMs(0);
  };

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <div className="lab-btn-row">
          <button
            type="button"
            onClick={() => inputRef.current?.focus()}
            className="btn btn-sm"
          >
            Focus Input via Ref
          </button>
          <button type="button" onClick={toggleStopwatch} className="btn btn-primary btn-sm">
            {running ? 'Pause Timer' : 'Start Timer'}
          </button>
          <button type="button" onClick={resetStopwatch} className="btn btn-sm">
            Reset
          </button>
        </div>

        <span className="badge badge-neutral tabular-nums">
          RENDERS: {renderCountRef.current}
        </span>
      </div>

      <div className="lab-grid-2">
        <input
          ref={inputRef}
          type="text"
          className="text-input"
          placeholder="Target DOM node for inputRef.current.focus()"
        />
        <div className="lab-surface-box">
          <div className="field-label">
            <span>STOPWATCH (REF INTERVAL)</span>
            <span className="tabular-nums font-mono">{(elapsedMs / 1000).toFixed(2)}s</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Lab 2.4: useReducer & Finite State Machines
 */
const initialFsm = {
  status: 'idle',
  payload: null,
  error: null,
  history: ['INIT -> idle'],
};

function fsmReducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return {
        status: 'loading',
        payload: null,
        error: null,
        history: [`FETCH_START -> loading`, ...state.history].slice(0, 5),
      };
    case 'FETCH_SUCCESS':
      return {
        status: 'success',
        payload: { latencyMs: 12.4, nodes: 6 },
        error: null,
        history: [`FETCH_SUCCESS -> success`, ...state.history].slice(0, 5),
      };
    case 'FETCH_ERROR':
      return {
        status: 'error',
        payload: null,
        error: 'ERR_UPSTREAM_TIMEOUT',
        history: [`FETCH_ERROR -> error`, ...state.history].slice(0, 5),
      };
    case 'RESET':
      return {
        ...initialFsm,
        history: [`RESET -> idle`, ...state.history].slice(0, 5),
      };
    default:
      return state;
  }
}

function ReducerFsmLab() {
  const [state, dispatch] = useReducer(fsmReducer, initialFsm);

  const badgeClass =
    state.status === 'success'
      ? 'badge-emerald'
      : state.status === 'error'
      ? 'badge-rose'
      : state.status === 'loading'
      ? 'badge-amber'
      : 'badge-neutral';

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <div className="lab-btn-row">
          <button type="button" onClick={() => dispatch({ type: 'FETCH_START' })} className="btn btn-primary btn-sm">
            FETCH_START
          </button>
          <button type="button" onClick={() => dispatch({ type: 'FETCH_SUCCESS' })} className="btn btn-sm">
            FETCH_SUCCESS
          </button>
          <button type="button" onClick={() => dispatch({ type: 'FETCH_ERROR' })} className="btn btn-sm">
            FETCH_ERROR
          </button>
          <button type="button" onClick={() => dispatch({ type: 'RESET' })} className="btn btn-ghost btn-sm">
            RESET
          </button>
        </div>
        <span className={`badge ${badgeClass}`}>{state.status.toUpperCase()}</span>
      </div>

      <pre className="code-block">{JSON.stringify(state, null, 2)}</pre>
    </div>
  );
}

export default function Tier2Lab({ lessonId }) {
  switch (lessonId) {
    case 'usestate-immutability':
      return <ImmutabilityLab />;
    case 'useeffect-lifecycle':
      return <EffectLifecycleLab />;
    case 'useref-escapes':
      return <RefEscapeLab />;
    case 'usereducer-fsm':
      return <ReducerFsmLab />;
    default:
      return null;
  }
}
