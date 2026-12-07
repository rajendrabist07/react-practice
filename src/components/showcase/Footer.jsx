import { memo } from 'react';
import { ArrowUpRightIcon, BrandMarkIcon } from './Icons';

/**
 * Minimalist enterprise footer with operational status, build metadata,
 * and repository links.
 */
function Footer({ isLive }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-left">
          <BrandMarkIcon size={14} />
          <span className="font-mono">SysCore v2.4.0-prod</span>
          <span>|</span>
          <span>Copyright 2026 rajendrabist07. All rights reserved.</span>
        </div>

        <div className="footer-links">
          <span className="badge badge-neutral">
            <span className={`status-dot ${isLive ? 'emerald' : 'amber'}`} />
            {isLive ? 'ALL SYSTEMS OPERATIONAL' : 'TELEMETRY PAUSED'}
          </span>

          <a
            href="https://github.com/rajendrabist07/React"
            target="_blank"
            rel="noreferrer"
            className="footer-link font-mono"
          >
            <span>rajendrabist07/React</span>
            <ArrowUpRightIcon size={12} />
          </a>
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
