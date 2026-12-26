export default function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'Capture Your Space',
      desc: 'Upload 2 to 4 photos of your room or launch the live camera capture. Our vision model scans spatial contours, architectural openings, and existing furnishings.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      ),
      highlight: 'Multi-angle scanning',
    },
    {
      num: '02',
      title: 'Let AI Reimagine It',
      desc: 'Choose your desired aesthetic, select wall colors, or type a custom natural language instruction. The AI reconstructs layout, materials, and lighting tone.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
      ),
      highlight: 'Semantic design intelligence',
    },
    {
      num: '03',
      title: 'Step Into Your Design',
      desc: 'Inspect the transformed before-and-after room and rotate through an interactive 3D spatial orbit. Tweak lighting temperatures and explore architectural dimensions.',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      ),
      highlight: 'Spatial 3D & WebGL canvas',
    },
  ];

  return (
    <section id="how-it-works" className="how-it-works-section">
      <div className="section-container">
        {/* Header */}
        <div className="section-header-centered">
          <div className="section-eyebrow">
            <span className="eyebrow-dot" />
            <span>SEAMLESS WORKFLOW</span>
          </div>
          <h2 className="section-title">From Capture to Spatial Reality</h2>
          <p className="section-subtitle">
            Three simple steps powered by computer vision and generative spatial intelligence.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="steps-grid">
          {steps.map((step, idx) => (
            <div key={step.num} className="step-card">
              <div className="step-card-glow" />
              <div className="step-header">
                <span className="step-number">{step.num}</span>
                <div className="step-icon-wrap">{step.icon}</div>
              </div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-desc">{step.desc}</p>
              <div className="step-footer">
                <span className="step-badge">{step.highlight}</span>
              </div>
              {idx < steps.length - 1 && <div className="step-connector" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
