/**
 * Complete React 0-to-100 Mastery Curriculum.
 * 4 Progressive Tiers (17 modules total = 100 mastery points).
 * Zero emojis; deterministic automated validation checks without eval/new Function.
 */

export const CURRICULUM_TIERS = [
  {
    id: 'tier-1',
    code: 'TIER 01',
    title: 'React Foundations',
    range: '0 -> 25',
    description: 'Virtual DOM reconciliation, pure composition, controlled events, and clean conditional rendering.',
  },
  {
    id: 'tier-2',
    code: 'TIER 02',
    title: 'Hooks & State Mastery',
    range: '25 -> 55',
    description: 'Immutable state updates, effect lifecycle synchronization, DOM refs, and finite state machines.',
  },
  {
    id: 'tier-3',
    code: 'TIER 03',
    title: 'Architecture & Performance',
    range: '55 -> 80',
    description: 'Scoped Context providers, custom hooks, render memoization, and Error Boundary resilience.',
  },
  {
    id: 'tier-4',
    code: 'TIER 04',
    title: 'Advanced Patterns & Projects',
    range: '80 -> 100',
    description: 'Compound components, Portals, Concurrent transitions, and 3 production mini-projects.',
  },
];

export const CURRICULUM_LESSONS = [
  // =========================================================================
  // TIER 1: REACT FOUNDATIONS (25 pts)
  // =========================================================================
  {
    id: 'jsx-reconciliation',
    tierId: 'tier-1',
    points: 7,
    title: 'JSX & Keys Reconciliation',
    subtitle: 'Virtual DOM diffing and stable element identity across reorders.',
    mentalModel:
      'React compares the previous and next element trees by type and key. When a list reorders using array index keys, React reuses the DOM node at index 0 for a completely different item, carrying over stale uncontrolled input values.',
    codeNote: `// Bug: index key binds DOM state to slot position
{items.map((item, idx) => <Row key={idx} label={item.name} />)}

// Fix: stable domain ID preserves component instance identity
{items.map((item) => <Row key={item.id} label={item.name} />)}`,
    challenge: {
      prompt: 'Fix the list rendering snippet so each Row preserves its internal state when items are prepended or sorted.',
      starterCode: `function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map((task, index) => (
        <TaskRow key={index} title={task.title} />
      ))}
    </ul>
  );
}`,
      hint: 'Replace key={index} with key={task.id}.',
      tests: [
        {
          id: 'no-index-key',
          label: 'Does not use array index as key',
          validate: (code) => !/key=\{\s*index\s*\}/.test(code),
        },
        {
          id: 'uses-stable-id',
          label: 'Uses stable task.id as key',
          validate: (code) => /key=\{\s*task\.id\s*\}/.test(code),
        },
        {
          id: 'renders-title',
          label: 'Preserves title={task.title} prop',
          validate: (code) => /title=\{\s*task\.title\s*\}/.test(code),
        },
      ],
    },
  },
  {
    id: 'props-composition',
    tierId: 'tier-1',
    points: 6,
    title: 'Components & Props Composition',
    subtitle: 'Pure components, children slots, and avoiding prop drilling.',
    mentalModel:
      'Instead of threading props through intermediate layout components that do not use them, pass already-configured JSX via children or named slot props. Components stay pure when their output depends solely on props.',
    codeNote: `// Composition eliminates prop drilling through Layout
function Shell({ header, children }) {
  return (
    <div className="shell">
      <header>{header}</header>
      <main>{children}</main>
    </div>
  );
}`,
    challenge: {
      prompt: 'Refactor CardShell to accept a title prop and render nested JSX via the standard children prop.',
      starterCode: `function CardShell({ title }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {/* Render nested content here */}
    </section>
  );
}`,
      hint: 'Destructure children alongside title and render {children} inside <section>.',
      tests: [
        {
          id: 'destructures-children',
          label: 'Destructures children prop in signature',
          validate: (code) => /\{\s*title\s*,\s*children\s*\}|\{\s*children\s*,\s*title\s*\}/.test(code),
        },
        {
          id: 'renders-children',
          label: 'Renders {children} inside the container',
          validate: (code) => /\{children\}/.test(code),
        },
      ],
    },
  },
  {
    id: 'controlled-inputs',
    tierId: 'tier-1',
    points: 6,
    title: 'Controlled Inputs & SyntheticEvent',
    subtitle: 'Single source of truth between React state and form DOM nodes.',
    mentalModel:
      'A controlled input derives its value directly from React state and updates it via onChange(e => setValue(e.target.value)). React wraps native browser events in a cross-browser SyntheticEvent with consistent target properties.',
    codeNote: `const [email, setEmail] = useState('');
<input
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>`,
    challenge: {
      prompt: 'Convert the uncontrolled input into a controlled input bound to query and setQuery.',
      starterCode: `function SearchBox({ query, setQuery }) {
  return (
    <input
      type="text"
      defaultValue={query}
    />
  );
}`,
      hint: 'Replace defaultValue with value={query} and add onChange={(e) => setQuery(e.target.value)}.',
      tests: [
        {
          id: 'uses-value',
          label: 'Binds value={query} instead of defaultValue',
          validate: (code) => /\bvalue=\{\s*query\s*\}/.test(code) && !/defaultValue/.test(code),
        },
        {
          id: 'uses-onchange',
          label: 'Updates state via onChange with e.target.value',
          validate: (code) => /onChange=\{.*setQuery\(.*target\.value/.test(code.replace(/\s+/g, ' ')),
        },
      ],
    },
  },
  {
    id: 'conditional-list-patterns',
    tierId: 'tier-1',
    points: 6,
    title: 'Conditional & List Rendering',
    subtitle: 'Early returns, ternary branches, and avoiding falsy 0 leaks.',
    mentalModel:
      'Using count && <Badge /> renders a literal "0" in JSX when count is 0 because 0 is falsy in JavaScript but valid as a React text node. Always coerce to boolean (count > 0) or use explicit ternary expressions.',
    codeNote: `// Bug: renders "0" when items.length === 0
{items.length && <List items={items} />}

// Safe: explicit boolean check or early return
{items.length > 0 ? <List items={items} /> : <EmptyState />}`,
    challenge: {
      prompt: 'Fix the JSX expression so it never renders a stray "0" when notifications.length is zero.',
      starterCode: `function NotificationBar({ notifications }) {
  return (
    <div>
      {notifications.length && (
        <Badge count={notifications.length} />
      )}
    </div>
  );
}`,
      hint: 'Use notifications.length > 0 && (...) or a ternary expression.',
      tests: [
        {
          id: 'explicit-boolean',
          label: 'Uses explicit > 0 comparison or ternary',
          validate: (code) => /notifications\.length\s*>\s*0|notifications\.length\s*!==\s*0|\?/.test(code),
        },
        {
          id: 'preserves-badge',
          label: 'Renders <Badge count={notifications.length} />',
          validate: (code) => /<Badge\s+count=\{notifications\.length\}\s*\/>/.test(code),
        },
      ],
    },
  },

  // =========================================================================
  // TIER 2: HOOKS & STATE MASTERY (30 pts)
  // =========================================================================
  {
    id: 'usestate-immutability',
    tierId: 'tier-2',
    points: 8,
    title: 'useState & Immutable Updates',
    subtitle: 'Updater functions, batching, and reference equality checks.',
    mentalModel:
      'React schedules re-renders using Object.is() reference comparison. Mutating an array or object in place keeps the same reference, so React skips the re-render. Always return a new reference using spread syntax or functional updaters.',
    codeNote: `// Bug: mutates existing state reference
user.role = 'admin';
setUser(user);

// Fix: new object reference + functional updater for queued updates
setUser((prev) => ({ ...prev, role: 'admin' }));`,
    challenge: {
      prompt: 'Fix incrementTwice so both queued updates apply and return a new state value.',
      starterCode: `function CounterControls({ setCount }) {
  const incrementTwice = () => {
    setCount(count + 1);
    setCount(count + 1);
  };
  return <button onClick={incrementTwice}>+2</button>;
}`,
      hint: 'Use the functional updater form setCount((prev) => prev + 1) twice.',
      tests: [
        {
          id: 'functional-updater',
          label: 'Uses functional updater (prev => prev + 1)',
          validate: (code) => (code.match(/setCount\(\s*\(?\s*\w+\s*\)?\s*=>\s*\w+\s*\+\s*1\s*\)/g) || []).length >= 2,
        },
      ],
    },
  },
  {
    id: 'useeffect-lifecycle',
    tierId: 'tier-2',
    points: 8,
    title: 'useEffect & Cleanup Synchronization',
    subtitle: 'Dependency arrays, timer cleanup, and AbortController fetches.',
    mentalModel:
      'useEffect synchronizes React state with external systems (timers, WebSockets, network requests). Every effect that allocates a subscription or async request must return a cleanup function that tears it down before the next run or unmount.',
    codeNote: `useEffect(() => {
  const controller = new AbortController();
  fetch(url, { signal: controller.signal }).then(/* ... */);
  return () => controller.abort();
}, [url]);`,
    challenge: {
      prompt: 'Add a cleanup return function to clear the interval when the component unmounts or delayMs changes.',
      starterCode: `useEffect(() => {
  const id = setInterval(onTick, delayMs);
  // Missing cleanup
}, [onTick, delayMs]);`,
      hint: 'Return () => clearInterval(id); inside useEffect.',
      tests: [
        {
          id: 'returns-cleanup',
          label: 'Returns a cleanup arrow function',
          validate: (code) => /return\s*\(\)\s*=>\s*\{?\s*clearInterval\(\s*id\s*\)/.test(code),
        },
        {
          id: 'deps-array',
          label: 'Retains [onTick, delayMs] dependency array',
          validate: (code) => /\[\s*onTick\s*,\s*delayMs\s*\]/.test(code),
        },
      ],
    },
  },
  {
    id: 'useref-escapes',
    tierId: 'tier-2',
    points: 7,
    title: 'useRef & DOM Escapes',
    subtitle: 'Mutable instance boxes and direct DOM focus without re-renders.',
    mentalModel:
      'Updating ref.current does not trigger a re-render. Use useRef for values that must persist across renders without affecting visual output (timer IDs, render counts) or for imperative DOM APIs like inputRef.current.focus().',
    codeNote: `const inputRef = useRef(null);
const focusInput = () => inputRef.current?.focus();
return <input ref={inputRef} />;`,
    challenge: {
      prompt: 'Wire inputRef to the <input> element and call .focus() safely inside handleFocus.',
      starterCode: `function FocusLab() {
  const inputRef = useRef(null);
  const handleFocus = () => {
    // Focus input element
  };
  return <input type="text" />;
}`,
      hint: 'Call inputRef.current?.focus() in handleFocus and attach ref={inputRef} on <input>.',
      tests: [
        {
          id: 'attaches-ref',
          label: 'Attaches ref={inputRef} to <input>',
          validate: (code) => /ref=\{\s*inputRef\s*\}/.test(code),
        },
        {
          id: 'calls-focus',
          label: 'Calls inputRef.current.focus() in handler',
          validate: (code) => /inputRef\.current\??\.focus\(\)/.test(code),
        },
      ],
    },
  },
  {
    id: 'usereducer-fsm',
    tierId: 'tier-2',
    points: 7,
    title: 'useReducer & Finite State Machines',
    subtitle: 'Deterministic state transitions with explicit action payloads.',
    mentalModel:
      'When multiple state flags (isLoading, error, data) must transition together, independent useState calls risk impossible states. useReducer centralizes transitions in a pure reducer(state, action) function.',
    codeNote: `function reducer(state, action) {
  switch (action.type) {
    case 'FETCH_START':
      return { status: 'loading', error: null };
    case 'FETCH_SUCCESS':
      return { status: 'success', data: action.payload };
    default:
      return state;
  }
}`,
    challenge: {
      prompt: 'Complete the RESET case in the reducer so it returns { status: "idle", data: null, error: null }.',
      starterCode: `function requestReducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...state, status: 'loading', error: null };
    case 'RESET':
      // Return initial idle state
    default:
      return state;
  }
}`,
      hint: "Add return { status: 'idle', data: null, error: null }; under case 'RESET':",
      tests: [
        {
          id: 'reset-status',
          label: "Sets status to 'idle'",
          validate: (code) => /case\s+'RESET':[\s\S]*status:\s*['"]idle['"]/.test(code),
        },
        {
          id: 'reset-nulls',
          label: 'Resets data and error to null',
          validate: (code) => /data:\s*null/.test(code) && /error:\s*null/.test(code),
        },
      ],
    },
  },

  // =========================================================================
  // TIER 3: ARCHITECTURE & PERFORMANCE (25 pts)
  // =========================================================================
  {
    id: 'context-scaling',
    tierId: 'tier-3',
    points: 6,
    title: 'Context API & State Scaling',
    subtitle: 'Scoped providers and splitting state from dispatch.',
    mentalModel:
      'Every consumer of a Context re-renders whenever the Provider value reference changes. Split high-frequency state from stable dispatch functions, and memoize Provider value objects.',
    codeNote: `const value = useMemo(() => ({ user, theme }), [user, theme]);
return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;`,
    challenge: {
      prompt: 'Memoize the context value object with useMemo so consumers do not re-render on unrelated parent renders.',
      starterCode: `function ThemeProvider({ theme, setTheme, children }) {
  const value = { theme, setTheme };
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}`,
      hint: 'Wrap { theme, setTheme } in useMemo(() => ({ theme, setTheme }), [theme, setTheme]).',
      tests: [
        {
          id: 'uses-usememo',
          label: 'Wraps Provider value in useMemo',
          validate: (code) => /useMemo\(\s*\(\)\s*=>\s*\(\{\s*theme\s*,\s*setTheme\s*\}\)/.test(code),
        },
        {
          id: 'deps-correct',
          label: 'Includes [theme, setTheme] dependency array',
          validate: (code) => /\[\s*theme\s*,\s*setTheme\s*\]/.test(code),
        },
      ],
    },
  },
  {
    id: 'custom-hooks',
    tierId: 'tier-3',
    points: 6,
    title: 'Custom Hooks Engineering',
    subtitle: 'Extracting reusable stateful logic (useDebounce, useLocalStorage).',
    mentalModel:
      'Custom hooks compose built-in hooks behind a domain-specific API. They share stateful logic (not state itself) across components while keeping UI components declarative.',
    codeNote: `function useDebounce(value, delayMs) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}`,
    challenge: {
      prompt: 'Complete useDebounce by scheduling setDebounced(value) after delayMs and returning clearTimeout(id).',
      starterCode: `function useDebounce(value, delayMs) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    // Schedule timeout and return cleanup
  }, [value, delayMs]);
  return debounced;
}`,
      hint: 'Use const id = setTimeout(() => setDebounced(value), delayMs); and return () => clearTimeout(id);',
      tests: [
        {
          id: 'sets-timeout',
          label: 'Calls setTimeout with setDebounced(value)',
          validate: (code) => /setTimeout\(\s*\(\)\s*=>\s*setDebounced\(\s*value\s*\)\s*,\s*delayMs\s*\)/.test(code),
        },
        {
          id: 'clears-timeout',
          label: 'Returns cleanup calling clearTimeout',
          validate: (code) => /return\s*\(\)\s*=>\s*clearTimeout\(/.test(code),
        },
      ],
    },
  },
  {
    id: 'performance-memo',
    tierId: 'tier-3',
    points: 7,
    title: 'Performance Optimization',
    subtitle: 'React.memo, useMemo, and useCallback referential stability.',
    mentalModel:
      'Wrapping a child in React.memo only skips re-renders if every prop keeps the same reference. Inline functions and derived arrays create new references on each parent render unless stabilized with useCallback and useMemo.',
    codeNote: `const handleSelect = useCallback((id) => setSelected(id), []);
const MemoRow = React.memo(Row);`,
    challenge: {
      prompt: 'Stabilize onSelect with useCallback and wrap HeavyRow with React.memo.',
      starterCode: `const HeavyRow = ({ item, onSelect }) => (
  <button onClick={() => onSelect(item.id)}>{item.label}</button>
);

function Parent({ items, setSelectedId }) {
  const onSelect = (id) => setSelectedId(id);
  return items.map((i) => <HeavyRow key={i.id} item={i} onSelect={onSelect} />);
}`,
      hint: 'Wrap HeavyRow in React.memo(...) and wrap onSelect in useCallback(..., [setSelectedId]).',
      tests: [
        {
          id: 'uses-react-memo',
          label: 'Wraps HeavyRow with React.memo',
          validate: (code) => /React\.memo\(/.test(code),
        },
        {
          id: 'uses-usecallback',
          label: 'Stabilizes onSelect with useCallback',
          validate: (code) => /useCallback\(/.test(code),
        },
      ],
    },
  },
  {
    id: 'error-boundaries',
    tierId: 'tier-3',
    points: 6,
    title: 'Error Boundaries & Resilience',
    subtitle: 'Isolating render crashes with getDerivedStateFromError.',
    mentalModel:
      'Unhandled render errors unmount the entire React tree. Class-based Error Boundaries implement static getDerivedStateFromError(error) to catch subtree failures and render a recoverable fallback UI.',
    codeNote: `class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}`,
    challenge: {
      prompt: 'Implement static getDerivedStateFromError(error) to transition ErrorBoundary into its fallback state.',
      starterCode: `class ErrorBoundary extends React.Component {
  state = { hasError: false };
  // Add static getDerivedStateFromError here
  render() {
    if (this.state.hasError) return <Fallback />;
    return this.props.children;
  }
}`,
      hint: 'Add static getDerivedStateFromError() { return { hasError: true }; }',
      tests: [
        {
          id: 'has-static-method',
          label: 'Defines static getDerivedStateFromError',
          validate: (code) => /static\s+getDerivedStateFromError\s*\(/.test(code),
        },
        {
          id: 'returns-has-error',
          label: 'Returns { hasError: true }',
          validate: (code) => /return\s*\{\s*hasError:\s*true\s*\}/.test(code),
        },
      ],
    },
  },

  // =========================================================================
  // TIER 4: ADVANCED PATTERNS & MINI-PROJECTS (20 pts)
  // =========================================================================
  {
    id: 'advanced-patterns',
    tierId: 'tier-4',
    points: 5,
    title: 'Compound Components & Portals',
    subtitle: 'Implicit shared state via Context and DOM escape via createPortal.',
    mentalModel:
      'Compound components (e.g. Tabs + Tabs.List + Tabs.Panel) share state implicitly via an internal Context, giving callers clean declarative markup. Portals (createPortal) render overlays outside overflow-hidden parents while preserving React event bubbling.',
    codeNote: `return createPortal(
  <div className="modal-backdrop">{children}</div>,
  document.body
);`,
    challenge: {
      prompt: 'Render ModalOverlay into document.body using createPortal.',
      starterCode: `function ModalOverlay({ isOpen, children }) {
  if (!isOpen) return null;
  return <div className="modal">{children}</div>;
}`,
      hint: 'Wrap the JSX in createPortal(<div className="modal">{children}</div>, document.body).',
      tests: [
        {
          id: 'uses-create-portal',
          label: 'Calls createPortal(..., document.body)',
          validate: (code) => /createPortal\([\s\S]*document\.body\s*\)/.test(code),
        },
      ],
    },
  },
  {
    id: 'concurrent-react',
    tierId: 'tier-4',
    points: 5,
    title: 'Concurrent React & Transitions',
    subtitle: 'Keeping inputs responsive during heavy list updates with useTransition.',
    mentalModel:
      'Urgent updates (typing in an input) should never be blocked by expensive derived renders (filtering 5,000 rows). Wrapping the non-urgent state update in startTransition lets React interrupt and prioritize keystrokes.',
    codeNote: `const [isPending, startTransition] = useTransition();
const handleChange = (e) => {
  setInput(e.target.value); // urgent
  startTransition(() => setFilter(e.target.value)); // interruptible
};`,
    challenge: {
      prompt: 'Wrap setFilter(next) inside startTransition so typing in the search input stays responsive.',
      starterCode: `function ConcurrentFilter({ setQuery, setFilter }) {
  const [isPending, startTransition] = useTransition();
  const onChange = (e) => {
    const next = e.target.value;
    setQuery(next);
    setFilter(next);
  };
  return <input onChange={onChange} />;
}`,
      hint: 'Wrap setFilter(next) in startTransition(() => setFilter(next)).',
      tests: [
        {
          id: 'wraps-start-transition',
          label: 'Wraps setFilter(next) in startTransition',
          validate: (code) => /startTransition\(\s*\(\)\s*=>\s*setFilter\(\s*next\s*\)\s*\)/.test(code),
        },
      ],
    },
  },
  {
    id: 'project-kanban',
    tierId: 'tier-4',
    points: 4,
    title: 'Project 1: Task & Kanban Flow Engine',
    subtitle: 'Multi-column immutable task transitions with priority filtering.',
    mentalModel:
      'A Kanban engine models columns as enum states (BACKLOG, IN_PROGRESS, DONE) and performs pure array transitions without mutating task objects.',
    codeNote: `setTasks((prev) =>
  prev.map((t) => (t.id === id ? { ...t, stage: nextStage } : t))
);`,
    challenge: {
      prompt: 'Verify you can write an immutable stage transition helper using .map() and object spread.',
      starterCode: `const moveTask = (tasks, id, nextStage) =>
  tasks.map((t) => (t.id === id ? t : t));`,
      hint: 'Replace the true branch with { ...t, stage: nextStage }.',
      tests: [
        {
          id: 'immutable-spread',
          label: 'Returns new object { ...t, stage: nextStage }',
          validate: (code) => /\{\s*\.\.\.t\s*,\s*stage:\s*nextStage\s*\}/.test(code),
        },
      ],
    },
  },
  {
    id: 'project-api-explorer',
    tierId: 'tier-4',
    points: 3,
    title: 'Project 2: API Data Explorer',
    subtitle: 'Race-safe async query explorer with status machine and caching.',
    mentalModel:
      'Every async data explorer needs request cancellation (AbortController) and an explicit status enum (idle, loading, resolved, error) to prevent stale responses from overwriting newer queries.',
    codeNote: `const controller = new AbortController();
// Always pass { signal: controller.signal } to fetch`,
    challenge: {
      prompt: 'Pass the AbortController signal into fetch() so stale requests cancel cleanly.',
      starterCode: `async function fetchEndpoint(url, controller) {
  const res = await fetch(url);
  return res.json();
}`,
      hint: 'Call fetch(url, { signal: controller.signal }).',
      tests: [
        {
          id: 'passes-signal',
          label: 'Passes { signal: controller.signal } to fetch',
          validate: (code) => /fetch\(\s*url\s*,\s*\{\s*signal:\s*controller\.signal\s*\}\s*\)/.test(code),
        },
      ],
    },
  },
  {
    id: 'project-cart-calculator',
    tierId: 'tier-4',
    points: 3,
    title: 'Project 3: Live Cart & Pricing Calculator',
    subtitle: 'Derived totals, memoized tax/discount calculation, and quantity guards.',
    mentalModel:
      'Never store derived totals (subtotal, tax, grandTotal) in separate useState variables. Compute them from the canonical items array using useMemo to eliminate state synchronization bugs.',
    codeNote: `const subtotal = useMemo(
  () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
  [items]
);`,
    challenge: {
      prompt: 'Compute subtotal from items using Array.reduce inside useMemo.',
      starterCode: `const subtotal = useMemo(() => {
  return 0;
}, [items]);`,
      hint: 'Return items.reduce((sum, item) => sum + item.price * item.qty, 0).',
      tests: [
        {
          id: 'uses-reduce',
          label: 'Uses items.reduce(...) to sum price * qty',
          validate: (code) => /items\.reduce\(/.test(code) && /price\s*\*\s*\w+\.qty/.test(code),
        },
      ],
    },
  },
];
