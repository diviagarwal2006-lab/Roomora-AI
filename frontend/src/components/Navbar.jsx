import { useState, useEffect } from 'react';

export default function Navbar({ onOpenStudio }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header-inner">
        {/* Brand */}
        <a href="#hero" className="brand-logo" onClick={(e) => { e.preventDefault(); scrollTo('hero'); }}>
          <div className="logo-symbol">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="14" stroke="rgba(140, 247, 240, 0.4)" strokeWidth="1.5" />
              <ellipse cx="16" cy="16" rx="14" ry="6" stroke="rgba(100, 140, 255, 0.6)" strokeWidth="1.5" transform="rotate(-30 16 16)" />
              <ellipse cx="16" cy="16" rx="14" ry="6" stroke="rgba(140, 247, 240, 0.7)" strokeWidth="1.5" transform="rotate(30 16 16)" />
              <circle cx="16" cy="16" r="3.5" fill="#8CF7F0" />
            </svg>
          </div>
          <span className="brand-name">
            Roomora <span className="brand-ai">AI</span>
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          <button type="button" className="nav-link" onClick={() => scrollTo('hero')}>
            Explore
          </button>
          <button type="button" className="nav-link" onClick={() => scrollTo('how-it-works')}>
            How It Works
          </button>
          <button type="button" className="nav-link" onClick={() => scrollTo('showcase')}>
            Showcase
          </button>
          <button type="button" className="nav-link" onClick={() => scrollTo('features')}>
            Features
          </button>
          <button type="button" className="nav-link" onClick={() => scrollTo('studio')}>
            Studio
          </button>
        </nav>

        {/* Header Right Actions */}
        <div className="header-actions">
          <div className="status-badge-header" title="AI Inference Engine Online">
            <span className="live-pulse" />
            <span className="status-text">Spatial AI Online</span>
          </div>

          <button
            type="button"
            className="cta-button glow-hover"
            onClick={() => {
              scrollTo('studio');
              if (onOpenStudio) onOpenStudio();
            }}
          >
            <span>Design Your Room</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="mobile-toggle"
            aria-label="Toggle navigation"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span className={`bar ${mobileMenuOpen ? 'open' : ''}`} />
            <span className={`bar ${mobileMenuOpen ? 'open' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer">
          <button type="button" className="mobile-link" onClick={() => scrollTo('hero')}>
            Explore
          </button>
          <button type="button" className="mobile-link" onClick={() => scrollTo('how-it-works')}>
            How It Works
          </button>
          <button type="button" className="mobile-link" onClick={() => scrollTo('showcase')}>
            Showcase
          </button>
          <button type="button" className="mobile-link" onClick={() => scrollTo('features')}>
            Features
          </button>
          <button type="button" className="mobile-link" onClick={() => scrollTo('studio')}>
            Design Studio
          </button>
          <div className="mobile-cta-box">
            <button
              type="button"
              className="cta-button full-width"
              onClick={() => {
                scrollTo('studio');
                if (onOpenStudio) onOpenStudio();
              }}
            >
              <span>Design Your Room</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
