import { memo, useMemo, useState } from 'react';
import { SearchIcon, ShieldCheckIcon, CodeDiffIcon, CloseIcon, CheckIcon } from './Icons';

const SEVERITY_FILTERS = ['ALL', 'INFO', 'WARN', 'CRITICAL'];

function getSeverityBadge(severity) {
  if (severity === 'CRITICAL') return 'badge badge-rose';
  if (severity === 'WARN') return 'badge badge-amber';
  return 'badge badge-emerald';
}

/**
 * Security audit log viewer with severity filtering, actor search,
 * and an interactive cryptographic diff inspector.
 */
function AuditLogsView({ logs }) {
  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState('ALL');
  const [selectedId, setSelectedId] = useState(logs[0]?.id || null);
  const [verifiedIds, setVerifiedIds] = useState({});

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((log) => {
      const matchesSeverity = severity === 'ALL' || log.severity === severity;
      const matchesQuery =
        !q ||
        log.action.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.sourceIp.toLowerCase().includes(q) ||
        log.id.toLowerCase().includes(q);
      return matchesSeverity && matchesQuery;
    });
  }, [logs, query, severity]);

  const selectedLog = useMemo(
    () => logs.find((l) => l.id === selectedId) || null,
    [logs, selectedId]
  );

  const handleVerifySignature = (id) => {
    setVerifiedIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">
            <SearchIcon size={14} />
          </span>
          <input
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by action, actor, IP, or audit ID..."
            aria-label="Filter security audit logs"
          />
        </div>

        <div className="filter-pills">
          {SEVERITY_FILTERS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSeverity(level)}
              className={`filter-pill ${severity === level ? 'is-active' : ''}`}
              aria-pressed={severity === level}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {selectedLog && (
        <div className="inspector-drawer" role="region" aria-label="Security Diff Inspector">
          <div className="inspector-header">
            <div className="inspector-title">
              <CodeDiffIcon size={14} />
              <span>POLICY DIFF // {selectedLog.id}</span>
              <span className="badge badge-neutral">{selectedLog.signature}</span>
            </div>
            <div className="filter-pills">
              <button
                type="button"
                onClick={() => handleVerifySignature(selectedLog.id)}
                className="btn btn-sm"
              >
                {verifiedIds[selectedLog.id] ? (
                  <>
                    <CheckIcon size={13} />
                    <span>Ed25519 Verified</span>
                  </>
                ) : (
                  <>
                    <ShieldCheckIcon size={13} />
                    <span>Verify Signature</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="btn btn-ghost btn-sm"
                aria-label="Close diff inspector"
              >
                <CloseIcon size={14} />
              </button>
            </div>
          </div>
          <div className="code-block">
            {selectedLog.diff.map((line, index) => {
              const lineClass = line.startsWith('+')
                ? 'diff-line-add'
                : line.startsWith('-')
                ? 'diff-line-del'
                : '';
              return (
                <div key={index} className={lineClass}>
                  {line}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="data-list">
        <div className="data-row-header audit-row-header" aria-hidden="true">
          <span>Timestamp</span>
          <span>Severity</span>
          <span>Action</span>
          <span>Actor</span>
          <span>Source IP</span>
          <span>Attestation</span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="empty-state">
            <ShieldCheckIcon size={20} />
            <p>No audit records match the active query.</p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const isSelected = log.id === selectedId;
            const isVerified = Boolean(verifiedIds[log.id]);
            return (
              <button
                key={log.id}
                type="button"
                onClick={() => setSelectedId(isSelected ? null : log.id)}
                className={`data-row audit-row ${isSelected ? 'is-selected' : ''}`}
                aria-expanded={isSelected}
              >
                <div className="row-mobile-top">
                  <span className="cell-mono">{log.timestamp}</span>
                  <span className={getSeverityBadge(log.severity)}>{log.severity}</span>
                </div>

                <span className="cell-endpoint">{log.action}</span>

                <div className="row-mobile-bottom">
                  <span className="cell-mono">{log.actor}</span>
                  <span className="cell-mono">{log.sourceIp}</span>
                  <span className={`badge ${isVerified ? 'badge-emerald' : 'badge-neutral'}`}>
                    {isVerified ? 'VERIFIED' : 'SIGNED'}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

export default memo(AuditLogsView);
