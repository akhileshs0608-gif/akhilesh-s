import React from 'react';
import compassDialSvg from '../assets/compass-dial.svg';

export function CompassDial({ size = 400 }) {
  return (
    <div
      className="compass-dial-wrap"
      style={{ width: `${size}px`, height: `${size}px` }}
      aria-label="Compass dial graphic"
    >
      <img src={compassDialSvg} alt="Future Academy AI compass dial" width={size} height={size} />
    </div>
  );
}

export function AuthCompassPanel() {
  return (
    <aside className="auth-compass-panel">
      <div className="auth-compass-spacer" aria-hidden="true" />
      <div className="auth-compass-hero">
        <CompassDial size={400} />
        <div className="auth-tagline">
          <h2 className="auth-tagline-title">Find your bearing in AI.</h2>
          <p className="auth-tagline-desc">
            Hands-on programs, workshops and recognised certification for learners across Tamil Nadu.
          </p>
        </div>
      </div>
      <p className="auth-motto">Learn today. Innovate tomorrow. Lead the future.</p>
    </aside>
  );
}
