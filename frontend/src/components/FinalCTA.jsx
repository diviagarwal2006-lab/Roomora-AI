export default function FinalCTA({ onStartDesigning }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="final-cta-section">
      <div className="cta-glow-background" aria-hidden="true">
        <div className="cta-orb cta-orb-left" />
        <div className="cta-orb cta-orb-right" />
      </div>

      <div className="cta-content-box">
        <div className="section-eyebrow">
          <span className="eyebrow-dot" />
          <span>START DESIGNING TODAY</span>
        </div>

        <h2 className="cta-heading">
          Your Space. Your Vision. <br />
          <span className="gradient-text">Reimagined.</span>
        </h2>

        <p className="cta-description">
          Start with the room you have. Discover the space you could create in seconds.
        </p>

        <div className="cta-actions">
          <button
            type="button"
            className="btn-primary-glow large-btn"
            onClick={() => {
              scrollTo('studio');
              if (onStartDesigning) onStartDesigning();
            }}
          >
            <span>Create Your Dream Space</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
