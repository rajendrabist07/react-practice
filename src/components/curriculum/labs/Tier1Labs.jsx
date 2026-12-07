import { useState } from 'react';

/**
 * Lab 1.1: JSX & Keys Reconciliation
 * Uncontrolled inputs inside rows reveal why index keys corrupt DOM state on prepend.
 */
function ReconciliationLab() {
  const [useStableKey, setUseStableKey] = useState(false);
  const [items, setItems] = useState([
    { id: 'usr-101', label: 'Auth Gateway' },
    { id: 'usr-102', label: 'Edge Router' },
  ]);
  const [seq, setSeq] = useState(103);

  const handlePrepend = () => {
    setItems((prev) => [{ id: `usr-${seq}`, label: `Worker #${seq}` }, ...prev]);
    setSeq((n) => n + 1);
  };

  const handleReset = () => {
    setItems([
      { id: 'usr-101', label: 'Auth Gateway' },
      { id: 'usr-102', label: 'Edge Router' },
    ]);
    setSeq(103);
  };

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <div className="segmented-group" role="group" aria-label="Key strategy">
          <button
            type="button"
            onClick={() => setUseStableKey(false)}
            className={`segmented-btn ${!useStableKey ? 'is-active' : ''}`}
          >
            key=&#123;index&#125; (Bug)
          </button>
          <button
            type="button"
            onClick={() => setUseStableKey(true)}
            className={`segmented-btn ${useStableKey ? 'is-active' : ''}`}
          >
            key=&#123;item.id&#125; (Fixed)
          </button>
        </div>

        <div className="lab-btn-row">
          <button type="button" onClick={handlePrepend} className="btn btn-primary btn-sm">
            Prepend Item
          </button>
          <button type="button" onClick={handleReset} className="btn btn-sm">
            Reset
          </button>
        </div>
      </div>

      <p className="lab-hint">
        Type a note into the first input below, then click &quot;Prepend Item&quot;. With index keys, the note stays pinned to slot 0 instead of moving with its item.
      </p>

      <div className="lab-list">
        {items.map((item, index) => (
          <div
            key={useStableKey ? `${item.id}-stable` : `idx-${index}`}
            className="lab-row-card"
          >
            <span className="badge badge-neutral font-mono">{item.id}</span>
            <span className="lab-row-title">{item.label}</span>
            <input
              type="text"
              className="text-input lab-row-input"
              placeholder="Uncontrolled note..."
              aria-label={`Note for ${item.label}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Lab 1.2: Components & Props Composition
 */
function PureCardShell({ headerSlot, footerSlot, children }) {
  return (
    <div className="lab-surface-box">
      <div className="lab-slot-header">{headerSlot}</div>
      <div className="lab-slot-body">{children}</div>
      {footerSlot && <div className="lab-slot-footer">{footerSlot}</div>}
    </div>
  );
}

function CompositionLab() {
  const [slotVariant, setSlotVariant] = useState('telemetry');

  const headerSlot =
    slotVariant === 'telemetry' ? (
      <span className="badge badge-emerald">SLOT: LIVE TELEMETRY</span>
    ) : (
      <span className="badge badge-amber">SLOT: SECURITY ALERT</span>
    );

  const footerSlot =
    slotVariant === 'telemetry' ? (
      <span className="cell-mono">Composed via headerSlot + children</span>
    ) : (
      <span className="cell-mono">Zero prop drilling through PureCardShell</span>
    );

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <span className="cell-mono">ACTIVE COMPOSITION VARIANT</span>
        <div className="segmented-group">
          <button
            type="button"
            onClick={() => setSlotVariant('telemetry')}
            className={`segmented-btn ${slotVariant === 'telemetry' ? 'is-active' : ''}`}
          >
            Telemetry Slot
          </button>
          <button
            type="button"
            onClick={() => setSlotVariant('alert')}
            className={`segmented-btn ${slotVariant === 'alert' ? 'is-active' : ''}`}
          >
            Alert Slot
          </button>
        </div>
      </div>

      <PureCardShell headerSlot={headerSlot} footerSlot={footerSlot}>
        <p className="lab-hint">
          {slotVariant === 'telemetry'
            ? 'Children JSX is instantiated in the parent and passed down directly.'
            : 'PureCardShell renders arbitrary JSX slots without knowing their domain logic.'}
        </p>
      </PureCardShell>
    </div>
  );
}

/**
 * Lab 1.3: Controlled Inputs & SyntheticEvent Inspector
 */
function ControlledInputsLab() {
  const [formState, setFormState] = useState({
    handle: 'rajendrabist07',
    environment: 'production',
  });
  const [lastEventMeta, setLastEventMeta] = useState({
    type: 'init',
    targetName: 'none',
    timestamp: 0,
  });

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    setLastEventMeta({
      type: event.type,
      targetName: name,
      timestamp: Math.round(event.timeStamp),
    });
  };

  const isValidHandle = /^[a-z0-9_-]{3,}$/i.test(formState.handle);

  return (
    <div className="lab-stack">
      <div className="lab-grid-2">
        <div className="lab-field">
          <label htmlFor="ctrl-handle" className="field-label">
            <span>SERVICE HANDLE</span>
            <span className={`badge ${isValidHandle ? 'badge-emerald' : 'badge-rose'}`}>
              {isValidHandle ? 'VALID' : 'MIN 3 CHARS'}
            </span>
          </label>
          <input
            id="ctrl-handle"
            name="handle"
            type="text"
            className="text-input"
            value={formState.handle}
            onChange={handleFieldChange}
          />
        </div>

        <div className="lab-field">
          <label htmlFor="ctrl-env" className="field-label">
            <span>TARGET ENV</span>
          </label>
          <select
            id="ctrl-env"
            name="environment"
            className="text-input"
            value={formState.environment}
            onChange={handleFieldChange}
          >
            <option value="production">production</option>
            <option value="staging">staging</option>
            <option value="preview">preview</option>
          </select>
        </div>
      </div>

      <pre className="code-block">
        {JSON.stringify(
          {
            controlledState: formState,
            syntheticEvent: lastEventMeta,
          },
          null,
          2
        )}
      </pre>
    </div>
  );
}

/**
 * Lab 1.4: Conditional & List Rendering Patterns
 */
function ConditionalRenderingLab() {
  const [count, setCount] = useState(0);
  const [safeMode, setSafeMode] = useState(false);

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <div className="segmented-group">
          <button
            type="button"
            onClick={() => setSafeMode(false)}
            className={`segmented-btn ${!safeMode ? 'is-active' : ''}`}
          >
            count &amp;&amp; Badge (Bug)
          </button>
          <button
            type="button"
            onClick={() => setSafeMode(true)}
            className={`segmented-btn ${safeMode ? 'is-active' : ''}`}
          >
            count &gt; 0 ? Badge : Empty
          </button>
        </div>

        <div className="lab-btn-row">
          <button type="button" onClick={() => setCount(0)} className="btn btn-sm">
            Set 0
          </button>
          <button type="button" onClick={() => setCount((c) => c + 1)} className="btn btn-primary btn-sm">
            Add Alert ({count})
          </button>
        </div>
      </div>

      <div className="lab-surface-box">
        <div className="field-label">
          <span>RENDERED OUTPUT</span>
          <span className="cell-mono">count = {count}</span>
        </div>
        <div className="lab-output-preview">
          {safeMode ? (
            count > 0 ? (
              <span className="badge badge-emerald">{count} ACTIVE ALERTS</span>
            ) : (
              <span className="badge badge-neutral">NO ACTIVE ALERTS</span>
            )
          ) : (
            <span className="font-mono">
              {count && <span className="badge badge-emerald">{count} ACTIVE ALERTS</span>}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Tier1Lab({ lessonId }) {
  switch (lessonId) {
    case 'jsx-reconciliation':
      return <ReconciliationLab />;
    case 'props-composition':
      return <CompositionLab />;
    case 'controlled-inputs':
      return <ControlledInputsLab />;
    case 'conditional-list-patterns':
      return <ConditionalRenderingLab />;
    default:
      return null;
  }
}
