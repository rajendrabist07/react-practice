import { memo } from 'react';
import { BrandHexIcon, CloseIcon, MenuIcon } from './Icons';

/**
 * Fixed glassmorphic workbench header with live 0-to-100 mastery progress bar
 * and mobile curriculum drawer toggle.
 */
function Header({
  masteryScore,
  completedCount,
  totalCount,
  isMobileMenuOpen,
  onToggleMobileMenu,
}) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-group">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="btn btn-sm mobile-menu-btn"
            aria-label={isMobileMenuOpen ? 'Close curriculum menu' : 'Open curriculum menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <CloseIcon size={15} /> : <MenuIcon size={15} />}
          </button>

          <div className="brand-logo">
            <BrandHexIcon size={16} />
          </div>
          <div className="brand-meta">
            <span className="brand-title">React 0-to-100 Workbench</span>
            <span className="env-badge">rajendrabist07/React</span>
          </div>
        </div>

        <div className="header-actions">
          <div className="mastery-meter" aria-label={`Mastery score ${masteryScore} out of 100`}>
            <div className="mastery-labels">
              <span className="font-mono">MASTERY</span>
              <span className="font-mono tabular-nums">
                {masteryScore}/100 ({completedCount}/{totalCount})
              </span>
            </div>
            <div className="mastery-track">
              <div
                className="mastery-fill"
                style={{ width: `${Math.min(100, masteryScore)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default memo(Header);
