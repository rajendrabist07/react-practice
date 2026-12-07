import { memo, useMemo, useState } from 'react';
import { SearchIcon, TerminalIcon, CloseIcon, CopyIcon, CheckIcon } from './Icons';

const STATUS_FILTERS = ['ALL', '200', '429', '502'];

function getStatusBadgeClass(status) {
  if (status >= 500) return 'badge badge-rose';
  if (status >= 400) return 'badge badge-amber';
  return 'badge badge-emerald';
}

function getStatusLabel(status) {
  if (status === 200) return '200 OK';
  if (status === 429) return '429 LIMIT';
  if (status === 502) return '502 GATEWAY';
  return `${status}`;
}

/**
 * Live telemetry stream table with search, status filtering, buffer clear,
 * and an inline JSON trace payload inspector.
 */
function LiveStreamsView({ streams, onClearStreams }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const filteredStreams = useMemo(() => {
    const q = query.trim().toLowerCase();
    return streams.filter((item) => {
      const matchesStatus =
        statusFilter === 'ALL' || String(item.status) === statusFilter;
      const matchesQuery =
        !q ||
        item.endpoint.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.method.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [streams, query, statusFilter]);

  const selectedStream = useMemo(
    () => streams.find((s) => s.id === selectedId) || null,
    [streams, selectedId]
  );

  const handleCopyPayload = (stream) => {
    const text = JSON.stringify(stream.payload, null, 2);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(stream.id);
    setTimeout(() => setCopiedId(null), 1600);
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
            placeholder="Filter by endpoint, region, method, or trace ID..."
            aria-label="Filter telemetry streams"
          />
        </div>

        <div className="filter-pills">
          {STATUS_FILTERS.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setStatusFilter(code)}
              className={`filter-pill ${statusFilter === code ? 'is-active' : ''}`}
              aria-pressed={statusFilter === code}
            >
              {code === 'ALL' ? 'ALL' : `HTTP ${code}`}
            </button>
          ))}
          <button
            type="button"
            onClick={onClearStreams}
            className="btn btn-ghost btn-sm"
            disabled={streams.length === 0}
          >
            Clear Buffer
          </button>
        </div>
      </div>

      {selectedStream && (
        <div className="inspector-drawer" role="region" aria-label="Trace Payload Inspector">
          <div className="inspector-header">
            <div className="inspector-title">
              <TerminalIcon size={14} />
              <span>TRACE INSPECTOR // {selectedStream.id}</span>
              <span className={getStatusBadgeClass(selectedStream.status)}>
                {getStatusLabel(selectedStream.status)}
              </span>
            </div>
            <div className="filter-pills">
              <button
                type="button"
                onClick={() => handleCopyPayload(selectedStream)}
                className="btn btn-sm"
              >
                {copiedId === selectedStream.id ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                <span>{copiedId === selectedStream.id ? 'Copied' : 'Copy JSON'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="btn btn-ghost btn-sm"
                aria-label="Close trace inspector"
              >
                <CloseIcon size={14} />
              </button>
            </div>
          </div>
          <pre className="code-block">
            {JSON.stringify(selectedStream.payload, null, 2)}
          </pre>
        </div>
      )}

      <div className="data-list">
        <div className="data-row-header" aria-hidden="true">
          <span>Timestamp</span>
          <span>Method</span>
          <span>Endpoint</span>
          <span>Edge POP</span>
          <span>Latency</span>
          <span>Status</span>
        </div>

        {filteredStreams.length === 0 ? (
          <div className="empty-state">
            <TerminalIcon size={20} />
            <p>No telemetry events match the active filter.</p>
          </div>
        ) : (
          filteredStreams.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(isSelected ? null : item.id)}
                className={`data-row ${isSelected ? 'is-selected' : ''}`}
                aria-expanded={isSelected}
              >
                <div className="row-mobile-top">
                  <span className="cell-mono">{item.timestamp}</span>
                  <span className="badge badge-neutral">{item.method}</span>
                </div>

                <span className="cell-endpoint">{item.endpoint}</span>

                <div className="row-mobile-bottom">
                  <span className="cell-mono">{item.region}</span>
                  <span className="cell-mono">{item.latencyMs.toFixed(1)} ms</span>
                  <span className={getStatusBadgeClass(item.status)}>
                    {getStatusLabel(item.status)}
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

export default memo(LiveStreamsView);
