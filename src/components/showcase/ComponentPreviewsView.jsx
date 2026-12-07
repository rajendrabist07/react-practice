import { memo, useMemo, useState } from 'react';
import { CheckIcon, CopyIcon, CpuIcon, ShieldCheckIcon, CodeDiffIcon } from './Icons';

const FSM_TRANSITIONS = {
  IDLE: { next: 'VALIDATING', label: 'Run Preflight' },
  VALIDATING: { next: 'COMMITTED', label: 'Commit Release' },
  COMMITTED: { next: 'ROLLED_BACK', label: 'Rollback' },
  ROLLED_BACK: { next: 'IDLE', label: 'Reset Machine' },
};

function getFsmBadge(state) {
  if (state === 'COMMITTED') return 'badge badge-emerald';
  if (state === 'VALIDATING') return 'badge badge-amber';
  if (state === 'ROLLED_BACK') return 'badge badge-rose';
  return 'badge badge-neutral';
}

/**
 * Interactive showcase of production React primitives:
 * 1. Finite State Machine (deployment lifecycle)
 * 2. Real-time Token Entropy & Format Validator
 * 3. Edge Rate-Limit Configurator with live JSON/Diff toggle
 */
function ComponentPreviewsView() {
  // 1. Finite State Machine state
  const [fsmState, setFsmState] = useState('IDLE');
  const [fsmHistory, setFsmHistory] = useState(['IDLE']);

  const advanceFsm = () => {
    const nextState = FSM_TRANSITIONS[fsmState].next;
    setFsmState(nextState);
    setFsmHistory((prev) => [nextState, ...prev].slice(0, 4));
  };

  // 2. Token Validator state
  const [tokenInput, setTokenInput] = useState('sk_live_sys_94f8a2c1e0b74d');
  const [copiedToken, setCopiedToken] = useState(false);

  const tokenChecks = useMemo(() => {
    const hasPrefix = /^sk_(live|test)_/.test(tokenInput);
    const hasLength = tokenInput.length >= 24;
    const hasCharset = /^[a-zA-Z0-9_]+$/.test(tokenInput);
    return {
      hasPrefix,
      hasLength,
      hasCharset,
      isValid: hasPrefix && hasLength && hasCharset,
    };
  }, [tokenInput]);

  const handleCopyToken = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(tokenInput).catch(() => {});
    }
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 1500);
  };

  // 3. Rate-Limit Configurator state
  const [burstLimit, setBurstLimit] = useState(250);
  const [configFormat, setConfigFormat] = useState('DIFF');

  return (
    <div className="previews-grid">
      {/* Card 1: Deployment State Machine */}
      <article className="preview-card">
        <div className="preview-card-header">
          <div>
            <h3 className="preview-title">Deployment State Machine</h3>
            <p className="preview-desc">
              Deterministic transition guard preventing invalid release states.
            </p>
          </div>
          <CpuIcon size={16} />
        </div>

        <div className="preview-body">
          <div className="field-label">
            <span>CURRENT STATE</span>
            <span className={getFsmBadge(fsmState)}>{fsmState}</span>
          </div>

          <div className="code-block">
            {fsmHistory.map((entry, idx) => (
              <div key={`${entry}-${idx}`}>
                {idx === 0 ? `> ${entry} (active)` : `  ${entry}`}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={advanceFsm}
            className="btn btn-primary btn-sm"
          >
            {FSM_TRANSITIONS[fsmState].label}
          </button>
        </div>
      </article>

      {/* Card 2: Token Format & Entropy Guard */}
      <article className="preview-card">
        <div className="preview-card-header">
          <div>
            <h3 className="preview-title">API Key Validator</h3>
            <p className="preview-desc">
              Zero-latency prefix, charset, and length validation with clipboard feedback.
            </p>
          </div>
          <ShieldCheckIcon size={16} />
        </div>

        <div className="preview-body">
          <div>
            <label htmlFor="token-validator-input" className="field-label">
              <span>SECRET KEY</span>
              <span className={`badge ${tokenChecks.isValid ? 'badge-emerald' : 'badge-rose'}`}>
                {tokenChecks.isValid ? 'VALID' : 'INVALID'}
              </span>
            </label>
            <input
              id="token-validator-input"
              type="text"
              className="text-input"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              spellCheck={false}
            />
          </div>

          <div className="filter-pills">
            <span className={`badge ${tokenChecks.hasPrefix ? 'badge-emerald' : 'badge-neutral'}`}>
              PREFIX sk_live_
            </span>
            <span className={`badge ${tokenChecks.hasLength ? 'badge-emerald' : 'badge-neutral'}`}>
              LEN {tokenInput.length}/24
            </span>
            <span className={`badge ${tokenChecks.hasCharset ? 'badge-emerald' : 'badge-neutral'}`}>
              ASCII_SAFE
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyToken}
            className="btn btn-sm"
          >
            {copiedToken ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
            <span>{copiedToken ? 'Copied to Clipboard' : 'Copy Key'}</span>
          </button>
        </div>
      </article>

      {/* Card 3: Rate-Limit Policy Inspector */}
      <article className="preview-card">
        <div className="preview-card-header">
          <div>
            <h3 className="preview-title">Edge Policy Configurator</h3>
            <p className="preview-desc">
              Live burst quota tuning with synchronized Diff and JSON policy views.
            </p>
          </div>
          <CodeDiffIcon size={16} />
        </div>

        <div className="preview-body">
          <div>
            <label htmlFor="burst-limit-slider" className="field-label">
              <span>BURST QUOTA (REQ / 10S)</span>
              <span className="tabular-nums">{burstLimit}</span>
            </label>
            <input
              id="burst-limit-slider"
              type="range"
              min={50}
              max={1000}
              step={50}
              value={burstLimit}
              onChange={(e) => setBurstLimit(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          <div className="segmented-group" role="group" aria-label="Policy output format">
            <button
              type="button"
              onClick={() => setConfigFormat('DIFF')}
              className={`segmented-btn ${configFormat === 'DIFF' ? 'is-active' : ''}`}
            >
              DIFF
            </button>
            <button
              type="button"
              onClick={() => setConfigFormat('JSON')}
              className={`segmented-btn ${configFormat === 'JSON' ? 'is-active' : ''}`}
            >
              JSON
            </button>
          </div>

          <pre className="code-block">
            {configFormat === 'DIFF'
              ? `- burstQuota: 200\n+ burstQuota: ${burstLimit}\n  windowSec: 10`
              : JSON.stringify({ rule: 'edge-waf-v2', burstQuota: burstLimit, windowSec: 10 }, null, 2)}
          </pre>
        </div>
      </article>
    </div>
  );
}

export default memo(ComponentPreviewsView);
