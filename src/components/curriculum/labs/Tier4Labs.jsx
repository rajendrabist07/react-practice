import { createContext, useContext, useMemo, useState, useTransition } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from '../Icons';

/**
 * Lab 4.1: Compound Components & Portals
 */
const CompoundTabsContext = createContext({ active: 'schema', setActive: () => {} });

function CompoundTabs({ defaultTab, children }) {
  const [active, setActive] = useState(defaultTab);
  const value = useMemo(() => ({ active, setActive }), [active]);
  return (
    <CompoundTabsContext.Provider value={value}>
      <div className="lab-surface-box">{children}</div>
    </CompoundTabsContext.Provider>
  );
}

CompoundTabs.List = function TabsList({ children }) {
  return <div className="segmented-group">{children}</div>;
};

CompoundTabs.Trigger = function TabsTrigger({ id, label }) {
  const { active, setActive } = useContext(CompoundTabsContext);
  return (
    <button
      type="button"
      onClick={() => setActive(id)}
      className={`segmented-btn ${active === id ? 'is-active' : ''}`}
    >
      {label}
    </button>
  );
};

CompoundTabs.Panel = function TabsPanel({ id, children }) {
  const { active } = useContext(CompoundTabsContext);
  if (active !== id) return null;
  return <div className="lab-slot-body">{children}</div>;
};

function AdvancedPatternsLab() {
  const [portalOpen, setPortalOpen] = useState(false);

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <span className="cell-mono">COMPOUND TABS + CREATEPORTAL</span>
        <button type="button" onClick={() => setPortalOpen(true)} className="btn btn-primary btn-sm">
          Open Portal Modal
        </button>
      </div>

      <CompoundTabs defaultTab="schema">
        <CompoundTabs.List>
          <CompoundTabs.Trigger id="schema" label="Schema" />
          <CompoundTabs.Trigger id="policy" label="Policy" />
        </CompoundTabs.List>
        <CompoundTabs.Panel id="schema">
          <p className="lab-hint">CompoundTabs shares active tab state implicitly via Context.</p>
        </CompoundTabs.Panel>
        <CompoundTabs.Panel id="policy">
          <p className="lab-hint">Callers compose Trigger and Panel declaratively without wiring props.</p>
        </CompoundTabs.Panel>
      </CompoundTabs>

      {portalOpen &&
        createPortal(
          <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setPortalOpen(false)}>
            <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="modal-search-row">
                <span className="font-mono" style={{ fontSize: '0.8125rem', flex: 1 }}>
                  PORTAL OVERLAY (MOUNTED ON DOCUMENT.BODY)
                </span>
                <button type="button" onClick={() => setPortalOpen(false)} className="btn btn-ghost btn-sm">
                  <CloseIcon size={14} />
                </button>
              </div>
              <div className="lab-slot-body" style={{ padding: '1rem' }}>
                <p className="lab-hint">
                  Rendered outside parent overflow containers using ReactDOM.createPortal while preserving React event bubbling.
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

/**
 * Lab 4.2: Concurrent React (useTransition vs Blocking Filter on 5,000 items)
 */
const DATASET_5000 = Array.from({ length: 5000 }, (_, i) => ({
  id: i + 1,
  name: `svc-worker-${String(i + 1).padStart(4, '0')}`,
  region: ['iad-01', 'sfo-02', 'fra-01', 'sin-01'][i % 4],
}));

function ConcurrentReactLab() {
  const [inputValue, setInputValue] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [useConcurrent, setUseConcurrent] = useState(true);
  const [isPending, startTransition] = useTransition();

  const handleSearchChange = (e) => {
    const next = e.target.value;
    setInputValue(next);
    if (useConcurrent) {
      startTransition(() => setFilterQuery(next));
    } else {
      setFilterQuery(next);
    }
  };

  const matches = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return DATASET_5000.slice(0, 8);
    return DATASET_5000.filter(
      (item) => item.name.includes(q) || item.region.includes(q)
    ).slice(0, 8);
  }, [filterQuery]);

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <div className="segmented-group">
          <button
            type="button"
            onClick={() => setUseConcurrent(true)}
            className={`segmented-btn ${useConcurrent ? 'is-active' : ''}`}
          >
            useTransition (Non-Blocking)
          </button>
          <button
            type="button"
            onClick={() => setUseConcurrent(false)}
            className={`segmented-btn ${!useConcurrent ? 'is-active' : ''}`}
          >
            Sync Render
          </button>
        </div>

        <span className={`badge ${isPending ? 'badge-amber' : 'badge-emerald'}`}>
          {isPending ? 'TRANSITION PENDING' : 'IDLE (5,000 ROWS)'}
        </span>
      </div>

      <input
        type="text"
        className="text-input"
        value={inputValue}
        onChange={handleSearchChange}
        placeholder="Filter 5,000 worker nodes (e.g. sfo-02 or 0420)..."
      />

      <div className="lab-list">
        {matches.map((item) => (
          <div key={item.id} className="lab-row-card">
            <span className="cell-mono">{item.name}</span>
            <span className="badge badge-neutral">{item.region}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Mini-Project 1: Task & Kanban Flow Engine
 */
const STAGES = ['BACKLOG', 'IN_PROGRESS', 'DONE'];

function KanbanProjectLab() {
  const [tasks, setTasks] = useState([
    { id: 't-1', title: 'Audit AbortController cleanup', stage: 'BACKLOG' },
    { id: 't-2', title: 'Memoize Context Provider value', stage: 'IN_PROGRESS' },
    { id: 't-3', title: 'Verify key reconciliation', stage: 'DONE' },
  ]);
  const [newTitle, setNewTitle] = useState('');

  const addTask = (e) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      ...prev,
      { id: `t-${Date.now()}`, title: trimmed, stage: 'BACKLOG' },
    ]);
    setNewTitle('');
  };

  const advanceStage = (id) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const idx = STAGES.indexOf(task.stage);
        const nextStage = STAGES[(idx + 1) % STAGES.length];
        return { ...task, stage: nextStage };
      })
    );
  };

  return (
    <div className="lab-stack">
      <form onSubmit={addTask} className="lab-toolbar">
        <input
          type="text"
          className="text-input"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="New engineering task..."
        />
        <button type="submit" className="btn btn-primary btn-sm">
          Add Task
        </button>
      </form>

      <div className="kanban-grid">
        {STAGES.map((stage) => {
          const columnTasks = tasks.filter((t) => t.stage === stage);
          return (
            <div key={stage} className="kanban-col">
              <div className="field-label">
                <span>{stage}</span>
                <span className="badge badge-neutral">{columnTasks.length}</span>
              </div>
              <div className="lab-list">
                {columnTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => advanceStage(task.id)}
                    className="kanban-card"
                    title="Click to advance stage"
                  >
                    <span>{task.title}</span>
                    <span className="cell-mono">Advance -&gt;</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Mini-Project 2: API Data Explorer
 */
const MOCK_ENDPOINTS = {
  '/v2/nodes': { region: 'iad-01', activeNodes: 18, healthy: true },
  '/v2/deployments': { latest: 'dpl_901a', status: 'READY', durationMs: 412 },
  '/v2/audit': { verifiedSignatures: 128, anomalies: 0 },
};

function ApiExplorerProjectLab() {
  const [endpoint, setEndpoint] = useState('/v2/nodes');
  const [status, setStatus] = useState('resolved');
  const [response, setResponse] = useState(MOCK_ENDPOINTS['/v2/nodes']);

  const runRequest = (target) => {
    setEndpoint(target);
    setStatus('loading');
    setTimeout(() => {
      setResponse(MOCK_ENDPOINTS[target]);
      setStatus('resolved');
    }, 280);
  };

  return (
    <div className="lab-stack">
      <div className="lab-toolbar">
        <div className="segmented-group">
          {Object.keys(MOCK_ENDPOINTS).map((ep) => (
            <button
              key={ep}
              type="button"
              onClick={() => runRequest(ep)}
              className={`segmented-btn ${endpoint === ep ? 'is-active' : ''}`}
            >
              {ep}
            </button>
          ))}
        </div>
        <span className={`badge ${status === 'loading' ? 'badge-amber' : 'badge-emerald'}`}>
          {status.toUpperCase()}
        </span>
      </div>

      <pre className="code-block">{JSON.stringify(response, null, 2)}</pre>
    </div>
  );
}

/**
 * Mini-Project 3: Live Cart & Pricing Calculator
 */
function CartCalculatorProjectLab() {
  const [items, setItems] = useState([
    { id: 'cpu', name: 'Dedicated Edge Worker', price: 49, qty: 2 },
    { id: 'kv', name: 'Global KV Replication', price: 29, qty: 1 },
  ]);
  const [promo, setPromo] = useState('SYSCORE20');

  const updateQty = (id, delta) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item
      )
    );
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discountRate = promo.trim().toUpperCase() === 'SYSCORE20' ? 0.2 : 0;
    const discount = subtotal * discountRate;
    const tax = (subtotal - discount) * 0.08;
    const grandTotal = subtotal - discount + tax;
    return { subtotal, discount, tax, grandTotal };
  }, [items, promo]);

  return (
    <div className="lab-stack">
      <div className="lab-list">
        {items.map((item) => (
          <div key={item.id} className="lab-row-card">
            <span className="lab-row-title">{item.name}</span>
            <span className="cell-mono">${item.price}/mo</span>
            <div className="lab-btn-row">
              <button type="button" onClick={() => updateQty(item.id, -1)} className="btn btn-sm">
                -
              </button>
              <span className="cell-mono tabular-nums">{item.qty}</span>
              <button type="button" onClick={() => updateQty(item.id, 1)} className="btn btn-sm">
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="lab-grid-2">
        <div className="lab-field">
          <label htmlFor="promo-input" className="field-label">
            <span>PROMO CODE (TRY SYSCORE20)</span>
          </label>
          <input
            id="promo-input"
            type="text"
            className="text-input"
            value={promo}
            onChange={(e) => setPromo(e.target.value)}
          />
        </div>

        <pre className="code-block">
          {`subtotal:   $${totals.subtotal.toFixed(2)}\ndiscount:  -$${totals.discount.toFixed(2)}\ntax (8%):   $${totals.tax.toFixed(2)}\ntotal:      $${totals.grandTotal.toFixed(2)}`}
        </pre>
      </div>
    </div>
  );
}

export default function Tier4Lab({ lessonId }) {
  switch (lessonId) {
    case 'advanced-patterns':
      return <AdvancedPatternsLab />;
    case 'concurrent-react':
      return <ConcurrentReactLab />;
    case 'project-kanban':
      return <KanbanProjectLab />;
    case 'project-api-explorer':
      return <ApiExplorerProjectLab />;
    case 'project-cart-calculator':
      return <CartCalculatorProjectLab />;
    default:
      return null;
  }
}
