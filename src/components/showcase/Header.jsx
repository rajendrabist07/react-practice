import { memo } from 'react';
import {
  BrandMarkIcon,
  ActivityPulseIcon,
  ShieldCheckIcon,
  LayersIcon,
  CommandIcon,
} from './Icons';

const NAV_ITEMS = [
  { id: 'streams', label: 'Streams', icon: ActivityPulseIcon },
  { id: 'audit', label: 'Audit Logs', icon: ShieldCheckIcon },
  { id: 'components', label: 'Components', icon: LayersIcon },
];

/**
 * Fixed glassmorphic top navigation bar with active view indicator,
 * live telemetry simulation toggle, and command palette trigger.
 */
function Header({ activeTab, onTabChange, isLive, onToggleLive, onOpenCommand }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-group">
          <div className="brand-logo">
            <BrandMarkIcon size={16} />
          </div>
          <div className="brand-meta">
            <span className="brand-title">rajendrabist07/React</span>
            <span className="env-badge">
              <span className="status-dot emerald" />
              PROD-US-EAST
            </span>
          </div>
        </div>

        <nav className="header-nav" aria-label="Primary Workspace Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`header-nav-btn ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={14} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            onClick={onToggleLive}
            className="btn btn-sm"
            aria-pressed={isLive}
            title={isLive ? 'Pause live telemetry stream' : 'Resume live telemetry stream'}
          >
            <span className={`status-dot ${isLive ? 'emerald pulse' : 'amber'}`} />
            <span className="font-mono">{isLive ? 'LIVE' : 'PAUSED'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            className="btn btn-sm"
            aria-label="Open command palette"
          >
            <CommandIcon size={13} />
            <span>Command</span>
            <kbd className="kbd-shortcut">Cmd K</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}

export default memo(Header);
