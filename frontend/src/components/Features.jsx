export default function Features() {
  const features = [
    {
      title: 'AI-Powered Spatial Redesign',
      desc: 'Multimodal vision models analyze your room walls, floor materials, doors, windows, and existing furniture coordinates to generate cohesive interior redesigns.',
      tag: 'Vision Inference',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
      ),
    },
    {
      title: 'Realistic Room Visualization',
      desc: 'Preview realistic lighting changes, wall palette transformations, and cohesive decorative accents matched to your original camera perspective.',
      tag: 'High Fidelity',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      ),
    },
    {
      title: 'Furniture & Color Intelligence',
      desc: 'Intelligently injects or replaces furniture elements—from beds and desks to ambient lamps and botanicals—based on your requested room vibe.',
      tag: 'Smart Layout',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
    {
      title: 'Interactive 3D Exploration',
      desc: 'Orbit, tilt, and zoom around a reconstructed 3D bounding box spatial room powered by Three.js and React Three Fiber with dynamic lighting tones.',
      tag: 'WebGL Engine',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="7.5 4.21 12 6.81 16.5 4.21" />
          <polyline points="7.5 19.79 7.5 14.6 3 12" />
          <polyline points="21 12 16.5 14.6 16.5 19.79" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
      ),
    },
    {
      title: 'Spatial AR & Responsive Modes',
      desc: 'Built ready for WebXR and responsive mobile viewports, allowing on-device camera capture and spatial bounding inspection on phone or desktop.',
      tag: 'Spatial Ready',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
          <rect x="2" y="7" width="20" height="15" rx="2" ry="2" />
          <polyline points="17 2 12 7 7 2" />
        </svg>
      ),
    },
    {
      title: 'Natural Language Customization',
      desc: 'Just type what you want in plain words: change wall tones, request warm evening lighting, or ask for minimalist Scandinavian furniture in one prompt.',
      tag: 'Prompt Driven',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
  ];

  return (
    <section id="features" className="features-section">
      <div className="section-container">
        {/* Header */}
        <div className="section-header-centered">
          <div className="section-eyebrow">
            <span className="eyebrow-dot" />
            <span>ENGINEERED CAPABILITIES</span>
          </div>
          <h2 className="section-title">Built for the Next Generation of Living</h2>
          <p className="section-subtitle">
            Combining multi-view spatial estimation, intelligent color harmonizing, and real-time 3D reconstruction.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="features-grid">
          {features.map((feat) => (
            <div key={feat.title} className="feature-card">
              <div className="feature-card-glow" />
              <div className="feature-card-inner">
                <div className="feature-top-row">
                  <div className="feature-icon-box">{feat.icon}</div>
                  <span className="feature-pill">{feat.tag}</span>
                </div>
                <h3 className="feature-name">{feat.title}</h3>
                <p className="feature-body">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
