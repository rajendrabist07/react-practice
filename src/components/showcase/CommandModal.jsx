import { memo, useEffect, useMemo, useState } from 'react';
import {
  ActivityPulseIcon,
  CloseIcon,
  LayersIcon,
  SearchIcon,
  ShieldCheckIcon,
  TerminalIcon,
} from './Icons';

/**
 * Keyboard-accessible Command & Diagnostics modal (Cmd+K / Ctrl+K).
 */
function CommandModal({
  isOpen,
  onClose,
  onSelectTab,
  onToggleLive,
  onInjectEvent,
  isLive,
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const commands = useMemo(
    () => [
      {
        id: 'nav-streams',
        label: 'Switch to Live Data Streams',
        shortcut: 'VIEW 1',
        icon: ActivityPulseIcon,
        action: () => onSelectTab('streams'),
      },
      {
        id: 'nav-audit',
        label: 'Switch to Security Audit Logs',
        shortcut: 'VIEW 2',
        icon: ShieldCheckIcon,
        action: () => onSelectTab('audit'),
      },
      {
        id: 'nav-components',
        label: 'Switch to Component Previews',
        shortcut: 'VIEW 3',
        icon: LayersIcon,
        action: () => onSelectTab('components'),
      },
      {
        id: 'toggle-live',
        label: isLive ? 'Pause Live Telemetry Simulation' : 'Resume Live Telemetry Simulation',
        shortcut: 'STATE',
        icon: TerminalIcon,
        action: onToggleLive,
      },
      {
        id: 'emit-event',
        label: 'Emit Synthetic Telemetry Event',
        shortcut: 'EXEC',
        icon: TerminalIcon,
        action: onInjectEvent,
      },
    ],
    [isLive, onSelectTab, onToggleLive, onInjectEvent]
  );

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) => cmd.label.toLowerCase().includes(q));
  }, [commands, query]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={onClose}
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-search-row">
          <SearchIcon size={15} />
          <input
            type="text"
            className="modal-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or jump to view..."
            autoFocus
          />
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm"
            aria-label="Close command palette"
          >
            <CloseIcon size={14} />
          </button>
        </div>

        <div className="modal-list">
          {filteredCommands.length === 0 ? (
            <div className="empty-state">
              <p>No matching commands.</p>
            </div>
          ) : (
            filteredCommands.map((cmd) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  className="modal-item"
                  onClick={() => {
                    cmd.action();
                    onClose();
                  }}
                >
                  <span className="modal-item-left">
                    <Icon size={14} />
                    <span>{cmd.label}</span>
                  </span>
                  <span className="kbd-shortcut">{cmd.shortcut}</span>
                </button>
              );
            })
          )}
        </div>

        <div className="modal-footer">
          <span>SYSCORE COMMAND PALETTE</span>
          <span>ESC TO CLOSE</span>
        </div>
      </div>
    </div>
  );
}

export default memo(CommandModal);
