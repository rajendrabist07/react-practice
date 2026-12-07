import { memo } from 'react';
import {
  ActivityPulseIcon,
  ServerNodesIcon,
  CpuIcon,
  TerminalIcon,
} from './Icons';
import { TIME_WINDOWS } from './showcaseData';

/**
 * Lightweight inline SVG sparkline for metric cards.
 */
function Sparkline({ points, strokeColor }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const width = 72;
  const height = 20;

  const polylinePoints = points
    .map((val, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      className="sparkline-svg"
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
    >
      <polyline
        points={polylinePoints}
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Hero summary section with time-window controls and a 4-column
 * tabular-nums operational metric grid.
 */
function MetricGrid({
  metrics,
  timeWindow,
  onTimeWindowChange,
  onInjectEvent,
  isLive,
}) {
  const latencyIsWarning = metrics.p99Latency > 22;

  return (
    <section className="hero-section" aria-labelledby="control-plane-heading">
      <div className="hero-header">
        <div>
          <div className="hero-eyebrow">
            <span className={`status-dot ${isLive ? 'emerald pulse' : 'amber'}`} />
            <span>CONTROL PLANE // RUNTIME TELEMETRY</span>
          </div>
          <h1 id="control-plane-heading" className="hero-title">
            System Diagnostics &amp; Component Runtime
          </h1>
          <p className="hero-subtitle">
            Real-time edge telemetry, cryptographic audit verification, and interactive React state primitives.
          </p>
        </div>

        <div className="hero-controls">
          <div className="segmented-group" role="group" aria-label="Time window">
            {TIME_WINDOWS.map((win) => (
              <button
                key={win}
                type="button"
                onClick={() => onTimeWindowChange(win)}
                className={`segmented-btn ${timeWindow === win ? 'is-active' : ''}`}
                aria-pressed={timeWindow === win}
              >
                {win}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onInjectEvent}
            className="btn btn-primary btn-sm"
          >
            <TerminalIcon size={13} />
            <span>Emit Event</span>
          </button>
        </div>
      </div>

      <div className="metric-grid">
        <article className="metric-card">
          <div className="metric-card-top">
            <span className="metric-label">
              <ActivityPulseIcon size={14} />
              System Health
            </span>
            <span className="badge badge-emerald">NOMINAL</span>
          </div>
          <div className="metric-value-row">
            <span className="metric-value">{metrics.healthPct.toFixed(3)}%</span>
            <Sparkline points={metrics.healthSeries} strokeColor="var(--emerald)" />
          </div>
          <div className="metric-footer">
            <span>SLA TARGET 99.950%</span>
            <span className="tabular-nums">+0.012% ({timeWindow})</span>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-card-top">
            <span className="metric-label">
              <ServerNodesIcon size={14} />
              Active Listeners
            </span>
            <span className="badge badge-neutral">6 POPS</span>
          </div>
          <div className="metric-value-row">
            <span className="metric-value">
              {metrics.activeListeners.toLocaleString('en-US')}
            </span>
            <Sparkline points={metrics.listenerSeries} strokeColor="var(--text-secondary)" />
          </div>
          <div className="metric-footer">
            <span>WS + HTTP/3</span>
            <span className="tabular-nums">94.2% UTIL</span>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-card-top">
            <span className="metric-label">
              <CpuIcon size={14} />
              P99 Latency
            </span>
            <span className={`badge ${latencyIsWarning ? 'badge-amber' : 'badge-emerald'}`}>
              {latencyIsWarning ? 'ELEVATED' : 'OPTIMAL'}
            </span>
          </div>
          <div className="metric-value-row">
            <span className="metric-value">{metrics.p99Latency.toFixed(1)} ms</span>
            <Sparkline
              points={metrics.latencySeries}
              strokeColor={latencyIsWarning ? 'var(--amber)' : 'var(--emerald)'}
            />
          </div>
          <div className="metric-footer">
            <span>BUDGET &lt; 25.0 ms</span>
            <span className="tabular-nums">P50: {(metrics.p99Latency * 0.42).toFixed(1)} ms</span>
          </div>
        </article>

        <article className="metric-card">
          <div className="metric-card-top">
            <span className="metric-label">
              <TerminalIcon size={14} />
              Throughput
            </span>
            <span className="badge badge-neutral">INGEST</span>
          </div>
          <div className="metric-value-row">
            <span className="metric-value">
              {metrics.throughput.toLocaleString('en-US')}
              <span className="metric-unit">/s</span>
            </span>
            <Sparkline points={metrics.throughputSeries} strokeColor="var(--text-primary)" />
          </div>
          <div className="metric-footer">
            <span>ERR RATE 0.02%</span>
            <span className="tabular-nums">ZSTD 4.1x</span>
          </div>
        </article>
      </div>
    </section>
  );
}

export default memo(MetricGrid);
