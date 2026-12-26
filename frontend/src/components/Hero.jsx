import { useState } from 'react';
import HeroLightCanvas from './HeroLightCanvas.jsx';

export default function Hero({ onStartDesigning }) {
  const [heroToggle, setHeroToggle] = useState('after'); // 'before' | 'after'

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="hero" className="hero-section">
      {/* Background Fluid Light Vortex Canvas */}
      <HeroLightCanvas />

      <div className="hero-content-wrapper">
        {/* Left Column: Headlines & CTA */}
        <div className="hero-text-block">
          {/* Eyebrow badge */}
          <div className="eyebrow-badge">
            <span className="eyebrow-dot" />
            <span className="eyebrow-text">AI-POWERED SPATIAL DESIGN</span>
          </div>

          {/* Main Headline */}
          <h1 className="hero-headline">
            Reimagine Your Space. <br />
            <span className="gradient-text">See It Before It Exists.</span>
          </h1>

          {/* Supporting Copy */}
          <p className="hero-description">
            Transform your room with AI-powered interior design. Explore new colors, furniture,
            and layouts — then experience your vision in immersive 3D and AR.
          </p>

          {/* Action Buttons */}
          <div className="hero-cta-group">
            <button
              type="button"
              className="btn-primary-glow"
              onClick={() => {
                scrollTo('studio');
                if (onStartDesigning) onStartDesigning();
              }}
            >
              <span>Design My Room</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>

            <button
              type="button"
              className="btn-secondary-ghost"
              onClick={() => scrollTo('showcase')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
              </svg>
              <span>Explore the Experience</span>
            </button>
          </div>

          {/* Trust / Feature Line */}
          <div className="hero-trust-line">
            <div className="trust-avatars">
              <span className="avatar-dot dot-1" />
              <span className="avatar-dot dot-2" />
              <span className="avatar-dot dot-3" />
            </div>
            <span className="trust-text">
              From an empty room to a space that feels like you.
            </span>
          </div>
        </div>

        {/* Right Column: Floating Holographic Spatial Card */}
        <div className="hero-visual-block">
          <div className="spatial-floating-card">
            {/* Glowing border glow aura */}
            <div className="card-ambient-glow" />

            <div className="spatial-card-inner">
              {/* Header bar of the holographic card */}
              <div className="spatial-card-header">
                <div className="card-status-pill">
                  <span className="card-status-dot" />
                  <span>SPATIAL PREVIEW ENGINE</span>
                </div>
                {/* Before/After Quick Switch */}
                <div className="preview-toggle-pills">
                  <button
                    type="button"
                    className={`preview-pill ${heroToggle === 'before' ? 'active' : ''}`}
                    onClick={() => setHeroToggle('before')}
                  >
                    Before
                  </button>
                  <button
                    type="button"
                    className={`preview-pill ${heroToggle === 'after' ? 'active' : ''}`}
                    onClick={() => setHeroToggle('after')}
                  >
                    After
                  </button>
                </div>
              </div>

              {/* Holographic room imagery */}
              <div className="spatial-image-stage">
                <img
                  src={heroToggle === 'after' ? '/samples/modern-light-blue.jpg' : '/samples/room1.jpg'}
                  alt={heroToggle === 'after' ? 'AI Redesigned modern bedroom' : 'Original bedroom before redesign'}
                  className="spatial-main-image"
                />

                {/* Scanline beam overlay */}
                <div className="spatial-scanline" />

                {/* Corner reticle decorations */}
                <span className="corner-bracket top-left" />
                <span className="corner-bracket top-right" />
                <span className="corner-bracket bottom-left" />
                <span className="corner-bracket bottom-right" />

                {/* Floating telemetry tags */}
                <div className="floating-telemetry-tag tag-top-right">
                  <span className="tag-pulse" />
                  <div>
                    <span className="tag-title">AI Palette</span>
                    <span className="tag-val">Sky Mist & Warm Honey</span>
                  </div>
                </div>

                <div className="floating-telemetry-tag tag-bottom-left">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  </svg>
                  <div>
                    <span className="tag-title">3D Spatial Mesh</span>
                    <span className="tag-val">4.0m × 3.5m • 94.2% Conf</span>
                  </div>
                </div>
              </div>

              {/* Card Footer details */}
              <div className="spatial-card-footer">
                <div className="meta-pill">
                  <span className="meta-label">Style:</span>
                  <span className="meta-value">Modern Sage & Blue</span>
                </div>
                <div className="meta-pill">
                  <span className="meta-label">Lighting:</span>
                  <span className="meta-value">Ambient 2700K Warm</span>
                </div>
                <div className="meta-pill">
                  <span className="meta-label">Added:</span>
                  <span className="meta-value">+ Ivy, Lamps, Frames</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Down indicator */}
      <div className="hero-scroll-indicator" onClick={() => scrollTo('how-it-works')}>
        <span>EXPLORE PROCESS</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M7 13l5 5 5-5M7 6l5 5 5-5" />
        </svg>
      </div>
    </section>
  );
}
