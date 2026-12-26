export default function Footer() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-top-row">
          {/* Brand Col */}
          <div className="footer-brand-col">
            <div className="brand-logo">
              <div className="logo-symbol">
                <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="14" stroke="rgba(140, 247, 240, 0.4)" strokeWidth="1.5" />
                  <ellipse cx="16" cy="16" rx="14" ry="6" stroke="rgba(100, 140, 255, 0.6)" strokeWidth="1.5" transform="rotate(-30 16 16)" />
                  <ellipse cx="16" cy="16" rx="14" ry="6" stroke="rgba(140, 247, 240, 0.7)" strokeWidth="1.5" transform="rotate(30 16 16)" />
                  <circle cx="16" cy="16" r="3" fill="#8CF7F0" />
                </svg>
              </div>
              <span className="brand-name">
                Roomora <span className="brand-ai">AI</span>
              </span>
            </div>
            <p className="footer-tagline">
              AI-driven spatial interior design platform. Reimagine textures, lighting, and furniture in immersive 3D.
            </p>
            <div className="system-status-indicator">
              <span className="status-dot-pulse" />
              <span>All Systems Operational • Gemini 3.8 Flash AI</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Navigation</h4>
            <ul className="footer-links-list">
              <li><button type="button" onClick={() => scrollTo('hero')}>Explore</button></li>
              <li><button type="button" onClick={() => scrollTo('how-it-works')}>How It Works</button></li>
              <li><button type="button" onClick={() => scrollTo('showcase')}>Showcase</button></li>
              <li><button type="button" onClick={() => scrollTo('features')}>Features</button></li>
              <li><button type="button" onClick={() => scrollTo('studio')}>Design Studio</button></li>
            </ul>
          </div>

          {/* Tech Stack */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Architecture</h4>
            <div className="tech-badge-cloud">
              <span className="tech-tag">React 19</span>
              <span className="tech-tag">Three.js</span>
              <span className="tech-tag">R3F / Drei</span>
              <span className="tech-tag">Gemini Vision</span>
              <span className="tech-tag">Express Node</span>
              <span className="tech-tag">Supabase</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom-bar">
          <p className="copyright-text">
            © 2026 Roomora AI. Built for the AI Hackathon.
          </p>
          <div className="footer-meta-notes">
            <span>Spatial Computing & Interior Intelligence</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
