import { useState, useRef, useCallback, useEffect } from 'react';

const PRESETS = [
  {
    id: 'blue',
    title: 'Modern Sky Blue & Ambient Warmth',
    beforeImg: '/samples/room1.jpg',
    afterImg: '/samples/modern-light-blue.jpg',
    style: 'Modern Coastal Minimal',
    wallColor: 'Soft Sky Blue (#A2BCE0)',
    highlights: ['Warm 2700K Nightstand Lamps', 'Lush Trailing Pothos Vines', 'Framed Botanical Triptych', 'Textured Indigo Bedding'],
  },
  {
    id: 'green',
    title: 'Sage Green Sanctuary & Wood Craft',
    beforeImg: '/samples/room2.jpg',
    afterImg: '/samples/green-walls.jpg',
    style: 'Japandi & Botanical Sage',
    wallColor: 'Earthy Sage Green (#8BA888)',
    highlights: ['Fairylight Curtain Accent Glow', 'Solid Oak Writing Desk', 'High-Pile Wool Rug', 'Warm Candlelit Corners'],
  },
];

export default function BeforeAfterSlider() {
  const [sliderPos, setSliderPos] = useState(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState(false);
  const [activePreset, setActivePreset] = useState(0);
  const containerRef = useRef(null);

  const current = PRESETS[activePreset];

  const updatePosition = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percent);
  }, []);

  const handleMouseDown = () => setIsDragging(true);
  const handleTouchStart = () => setIsDragging(true);

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    const handleMouseMove = (e) => {
      if (isDragging) updatePosition(e.clientX);
    };
    const handleTouchMove = (e) => {
      if (isDragging && e.touches[0]) updatePosition(e.touches[0].clientX);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, updatePosition]);

  return (
    <section id="showcase" className="showcase-section">
      <div className="section-container">
        {/* Section Header */}
        <div className="section-header-centered">
          <div className="section-eyebrow">
            <span className="eyebrow-dot" />
            <span>INTERACTIVE TRANSFORMATION</span>
          </div>
          <h2 className="section-title">
            Drag to Reveal the Transformation.
          </h2>
          <p className="section-subtitle">
            Experience how Roomora AI restructures lighting, materials, and furnishings while preserving exact architectural boundaries.
          </p>

          {/* Preset Switcher */}
          <div className="preset-pill-group">
            {PRESETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                className={`preset-pill ${activePreset === idx ? 'active' : ''}`}
                onClick={() => {
                  setActivePreset(idx);
                  setSliderPos(50);
                }}
              >
                {p.title}
              </button>
            ))}
          </div>
        </div>

        {/* The Split Screen Slider Canvas Container */}
        <div className="slider-card-frame">
          <div
            ref={containerRef}
            className="slider-viewport"
            onMouseDown={(e) => {
              updatePosition(e.clientX);
              setIsDragging(true);
            }}
            onTouchStart={(e) => {
              if (e.touches[0]) updatePosition(e.touches[0].clientX);
              setIsDragging(true);
            }}
          >
            {/* Background Image: AFTER */}
            <img
              src={current.afterImg}
              alt="Redesigned room state"
              className="slider-image after-layer"
            />

            {/* Foreground Image: BEFORE (clipped by sliderPos) */}
            <div
              className="slider-clip-layer"
              style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
            >
              <img
                src={current.beforeImg}
                alt="Original room state"
                className="slider-image before-layer"
              />
            </div>

            {/* Floating Badges */}
            <div className="floating-badge badge-before" style={{ opacity: sliderPos > 15 ? 1 : 0.2 }}>
              <span>ORIGINAL ROOM</span>
            </div>
            <div className="floating-badge badge-after" style={{ opacity: sliderPos < 85 ? 1 : 0.2 }}>
              <span>AI REIMAGINED</span>
            </div>

            {/* Draggable Divider Handle */}
            <div
              className={`slider-divider ${isDragging ? 'is-active' : ''}`}
              style={{ left: `${sliderPos}%` }}
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
            >
              <div className="divider-line" />
              <div className="divider-handle">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
                </svg>
              </div>
            </div>
          </div>

          {/* Slider Meta Info Strip */}
          <div className="slider-details-strip">
            <div className="detail-item">
              <span className="detail-label">Design Style</span>
              <span className="detail-value">{current.style}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Palette Alteration</span>
              <span className="detail-value">{current.wallColor}</span>
            </div>
            <div className="detail-item wide">
              <span className="detail-label">Key Elements Injected</span>
              <div className="tag-chips-row">
                {current.highlights.map((h) => (
                  <span key={h} className="chip-mini">{h}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
