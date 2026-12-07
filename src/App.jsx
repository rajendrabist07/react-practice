import { useCallback, useEffect, useState } from 'react';
import './App.css';
import Header from './components/showcase/Header';
import MetricGrid from './components/showcase/MetricGrid';
import LiveStreamsView from './components/showcase/LiveStreamsView';
import AuditLogsView from './components/showcase/AuditLogsView';
import ComponentPreviewsView from './components/showcase/ComponentPreviewsView';
import CommandModal from './components/showcase/CommandModal';
import Footer from './components/showcase/Footer';
import {
  ActivityPulseIcon,
  LayersIcon,
  ShieldCheckIcon,
} from './components/showcase/Icons';
import {
  AUDIT_LOGS,
  INITIAL_STREAMS,
  SYNTHETIC_ENDPOINTS,
} from './components/showcase/showcaseData';

const INITIAL_METRICS = {
  healthPct: 99.984,
  activeListeners: 1428,
  p99Latency: 14.2,
  throughput: 8940,
  healthSeries: [99.97, 99.98, 99.975, 99.982, 99.986, 99.984],
  listenerSeries: [1390, 1405, 1412, 1435, 1420, 1428],
  latencySeries: [16.1, 15.4, 14.8, 15.2, 14.0, 14.2],
  throughputSeries: [8420, 8610, 8790, 8880, 8910, 8940],
};

function formatNowTimestamp() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const ms = String(now.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('streams');
  const [timeWindow, setTimeWindow] = useState('15m');
  const [isLive, setIsLive] = useState(true);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  const [metrics, setMetrics] = useState(INITIAL_METRICS);
  const [streams, setStreams] = useState(INITIAL_STREAMS);
  const [eventSeq, setEventSeq] = useState(1);

  const handleToggleLive = useCallback(() => {
    setIsLive((prev) => !prev);
  }, []);

  const handleInjectEvent = useCallback(() => {
    const template = SYNTHETIC_ENDPOINTS[eventSeq % SYNTHETIC_ENDPOINTS.length];
    const jitter = ((eventSeq * 7) % 11) - 4;
    const latencyMs = Math.max(4.1, template.latencyBase + jitter * 0.6);
    const id = `tr-${9842 + eventSeq}`;

    const nextEvent = {
      id,
      timestamp: formatNowTimestamp(),
      method: template.method,
      endpoint: template.endpoint,
      region: template.region,
      latencyMs,
      status: template.status,
      payload: {
        traceId: `${id}-exec`,
        edgePop: template.region,
        synthetic: true,
        latencyMs: Number(latencyMs.toFixed(1)),
      },
    };

    setStreams((prev) => [nextEvent, ...prev].slice(0, 24));
    setEventSeq((prev) => prev + 1);
  }, [eventSeq]);

  const handleClearStreams = useCallback(() => {
    setStreams([]);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Live telemetry simulation tick
  useEffect(() => {
    if (!isLive) return undefined;

    const timer = setInterval(() => {
      setMetrics((prev) => {
        const listenerDelta = Math.floor(Math.random() * 19) - 9;
        const latencyDelta = (Math.random() * 2.4 - 1.2);
        const throughputDelta = Math.floor(Math.random() * 140) - 65;

        const nextListeners = Math.max(1200, prev.activeListeners + listenerDelta);
        const nextLatency = Math.max(8.5, Math.min(28.0, prev.p99Latency + latencyDelta));
        const nextThroughput = Math.max(7200, prev.throughput + throughputDelta);

        return {
          ...prev,
          activeListeners: nextListeners,
          p99Latency: nextLatency,
          throughput: nextThroughput,
          listenerSeries: [...prev.listenerSeries.slice(1), nextListeners],
          latencySeries: [...prev.latencySeries.slice(1), nextLatency],
          throughputSeries: [...prev.throughputSeries.slice(1), nextThroughput],
        };
      });
    }, 2400);

    return () => clearInterval(timer);
  }, [isLive]);

  const tabs = [
    {
      id: 'streams',
      label: 'Live Data Streams',
      count: streams.length,
      icon: ActivityPulseIcon,
    },
    {
      id: 'audit',
      label: 'Security Audit Logs',
      count: AUDIT_LOGS.length,
      icon: ShieldCheckIcon,
    },
    {
      id: 'components',
      label: 'Component Previews',
      count: 3,
      icon: LayersIcon,
    },
  ];

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isLive={isLive}
        onToggleLive={handleToggleLive}
        onOpenCommand={() => setIsCommandOpen(true)}
      />

      <main className="container main-content">
        <MetricGrid
          metrics={metrics}
          timeWindow={timeWindow}
          onTimeWindowChange={setTimeWindow}
          onInjectEvent={handleInjectEvent}
          isLive={isLive}
        />

        <section className="workspace-panel" aria-label="Interactive Developer Workspace">
          <div className="workspace-tabs-bar">
            <div className="tab-list" role="tablist" aria-label="Workspace Views">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`tab-trigger ${isActive ? 'is-active' : ''}`}
                  >
                    <Icon size={14} />
                    <span>{tab.label}</span>
                    <span className="tab-count">{tab.count}</span>
                  </button>
                );
              })}
            </div>

            <span className="cell-mono">
              WINDOW: {timeWindow.toUpperCase()}
            </span>
          </div>

          {activeTab === 'streams' && (
            <LiveStreamsView
              streams={streams}
              onClearStreams={handleClearStreams}
            />
          )}

          {activeTab === 'audit' && <AuditLogsView logs={AUDIT_LOGS} />}

          {activeTab === 'components' && <ComponentPreviewsView />}
        </section>
      </main>

      <Footer isLive={isLive} />

      <CommandModal
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        onSelectTab={setActiveTab}
        onToggleLive={handleToggleLive}
        onInjectEvent={handleInjectEvent}
        isLive={isLive}
      />
    </div>
  );
}
