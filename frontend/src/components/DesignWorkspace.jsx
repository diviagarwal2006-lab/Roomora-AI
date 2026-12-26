import { useState, useRef, useEffect, lazy, Suspense } from 'react';
import CameraCapture from '../CameraCapture.jsx';

const RoomViewer = lazy(() => import('../RoomViewerComponent.jsx'));

const MIN_PHOTOS = 2;
const MAX_PHOTOS = 4;
const ACCEPT = 'image/jpeg,image/png,image/webp';

const STYLE_PRESETS = [
  { label: 'Modern Sky Blue', prompt: 'Make it modern, change the walls to soft light blue, add warm lighting, plants, and framed art.' },
  { label: 'Sage Green Botanical', prompt: 'Style with sage green walls, warm ambient lighting, fairylights, wooden furniture, and indoor plants.' },
  { label: 'Modern Minimalist', prompt: 'Create a clean modern minimalist design with sleek lines and uncluttered surfaces.' },
  { label: 'Japandi Warmth', prompt: 'Apply a warm Japandi aesthetic with light woods, organic textures, and peaceful neutrals.' },
  { label: 'Cozy Ambient Glow', prompt: 'Infuse cozy warm lighting, plush textiles, ambient candles, and warm neutral tones.' },
];

const COLOR_PALETTES = [
  { name: 'Sky Blue', hex: '#A2BCE0', promptColor: 'change walls to soft light blue' },
  { name: 'Sage Green', hex: '#8BA888', promptColor: 'change walls to sage green' },
  { name: 'Warm Terracotta', hex: '#C47A53', promptColor: 'change walls to warm terracotta' },
  { name: 'Crisp Off-White', hex: '#F2EFE9', promptColor: 'change walls to crisp off-white' },
  { name: 'Charcoal Noir', hex: '#2A2D34', promptColor: 'change walls to deep charcoal' },
];

const FURNITURE_CHIPS = [
  '+ Warm ambient lighting',
  '+ Indoor plants',
  '+ Wooden writing desk',
  '+ Floating shelves',
  '+ Plush rug',
  '+ Nightstand lamps',
  '+ Botanical framed art',
];

const EXAMPLE_PROMPTS = {
  0: 'Make it modern, change the walls to soft light blue, add warm lighting and botanical frames.',
  1: 'Transform with sage green walls, warm ambient lighting, fairy lights, and indoor plants.',
};

export default function DesignWorkspace({
  photos,
  setPhotos,
  analysis,
  instruction,
  setInstruction,
  design,
  loading,
  error,
  onAnalyze,
  onDesign,
  onStartOver,
}) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [resultSliderPos, setResultSliderPos] = useState(50);
  const [isDraggingResultSlider, setIsDraggingResultSlider] = useState(false);
  const resultSliderRef = useRef(null);
  const fileInputRef = useRef(null);

  // Default instruction on first load
  useEffect(() => {
    if (!instruction) {
      setInstruction(EXAMPLE_PROMPTS[selectedPhotoIndex] || EXAMPLE_PROMPTS[0]);
    }
  }, [selectedPhotoIndex, instruction, setInstruction]);

  function addFiles(event) {
    const chosen = Array.from(event.target.files || []);
    event.target.value = '';
    const added = chosen.map((file, i) => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      size: (file.size / 1024).toFixed(0) + ' KB',
      label: `Angle #${photos.length + i + 1}`,
    }));
    setPhotos((current) => [...current, ...added].slice(0, MAX_PHOTOS));
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDraggingOver(false);
    const files = Array.from(e.dataTransfer.files || []).filter(
      (f) => f.type === 'image/jpeg' || f.type === 'image/png' || f.type === 'image/webp'
    );
    if (!files.length) return;
    const added = files.map((file, i) => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      size: (file.size / 1024).toFixed(0) + ' KB',
      label: `Angle #${photos.length + i + 1}`,
    }));
    setPhotos((current) => [...current, ...added].slice(0, MAX_PHOTOS));
  }

  function removePhoto(index) {
    setPhotos((current) => current.filter((_, i) => i !== index));
    if (selectedPhotoIndex >= index && selectedPhotoIndex > 0) {
      setSelectedPhotoIndex((prev) => prev - 1);
    }
  }

  function addPhoto(file) {
    const photo = {
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
      size: (file.size / 1024).toFixed(0) + ' KB',
      label: `Angle #${photos.length + 1}`,
    };
    setPhotos((current) => [...current, photo].slice(0, MAX_PHOTOS));
  }

  // Quick-load demo room sample photos with consistent matching results
  async function loadSampleRoom() {
    setLoadingSample(true);
    try {
      const res1 = await fetch('/samples/room1.jpg');
      const blob1 = await res1.blob();
      const file1 = new File([blob1], 'room1.jpg', { type: 'image/jpeg' });

      const res2 = await fetch('/samples/room2.jpg');
      const blob2 = await res2.blob();
      const file2 = new File([blob2], 'room2.jpg', { type: 'image/jpeg' });

      setPhotos([
        { file: file1, preview: URL.createObjectURL(file1), name: 'room1.jpg', size: '102 KB', label: 'Angle #1 (Main Bed)' },
        { file: file2, preview: URL.createObjectURL(file2), name: 'room2.jpg', size: '72 KB', label: 'Angle #2 (Desk & Window)' },
      ]);
      setSelectedPhotoIndex(0);
      setInstruction(EXAMPLE_PROMPTS[0]);
    } catch {
      // fallback
    } finally {
      setLoadingSample(false);
    }
  }

  function selectAngle(index) {
    setSelectedPhotoIndex(index);
    setInstruction(EXAMPLE_PROMPTS[index] || EXAMPLE_PROMPTS[0]);
  }

  function applyStylePreset(prompt) {
    setInstruction((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${prompt}`.slice(0, 500) : prompt;
    });
  }

  function applyColor(promptColor) {
    setInstruction((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed}, ${promptColor}`.slice(0, 500) : promptColor;
    });
  }

  function addFurnitureChip(chip) {
    const clean = chip.replace(/^\+\s*/, '');
    setInstruction((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed}, add ${clean}`.slice(0, 500) : `Add ${clean}`;
    });
  }

  // Handle result split slider drag
  const handleResultSliderMove = (clientX) => {
    if (!resultSliderRef.current) return;
    const rect = resultSliderRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setResultSliderPos(percent);
  };

  useEffect(() => {
    const handleUp = () => setIsDraggingResultSlider(false);
    const handleMove = (e) => {
      if (isDraggingResultSlider) handleResultSliderMove(e.clientX);
    };
    const handleTouchMove = (e) => {
      if (isDraggingResultSlider && e.touches[0]) handleResultSliderMove(e.touches[0].clientX);
    };

    if (isDraggingResultSlider) {
      window.addEventListener('mouseup', handleUp);
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('touchend', handleUp);
      window.addEventListener('touchmove', handleTouchMove);
    }
    return () => {
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchend', handleUp);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isDraggingResultSlider]);

  const room = analysis?.room;

 // Resolve the original uploaded photo.
const resolvedOriginalImage =
  design?.originalImageUrl && !design.originalImageUrl.includes('placehold.co')
    ? design.originalImageUrl
    : photos[selectedPhotoIndex]?.preview ||
      (selectedPhotoIndex === 1 ? '/samples/room2.jpg' : '/samples/room1.jpg');

// Only show an actual generated result.
// Never silently substitute a demo image.
const resolvedResultImage =
  design?.resultImageUrl && !design.resultImageUrl.includes('placehold.co')
    ? design.resultImageUrl
    : null;
  return (
    <section id="studio" className="workspace-section">
      <div className="section-container">
        {/* Workspace Title & Progress Stepper */}
        <div className="workspace-header">
          <div className="section-eyebrow">
            <span className="eyebrow-dot" />
            <span>INTERACTIVE DESIGN STUDIO</span>
          </div>
          <h2 className="section-title">Design Workspace</h2>
          <p className="section-subtitle">
            Upload multi-angle photos of your space, inspect AI spatial telemetry, and watch your room transform in 3D.
          </p>

          {/* Flow Stepper Bar */}
          <div className="studio-stepper-bar">
            <div className={`step-node ${!analysis ? 'active' : 'completed'}`}>
              <span className="node-num">1</span>
              <span className="node-label">Capture Photos</span>
            </div>
            <div className="step-trail-line" />
            <div className={`step-node ${analysis && !design ? 'active' : design ? 'completed' : ''}`}>
              <span className="node-num">2</span>
              <span className="node-label">Spatial Telemetry & Prompt</span>
            </div>
            <div className="step-trail-line" />
            <div className={`step-node ${design ? 'active' : ''}`}>
              <span className="node-num">3</span>
              <span className="node-label">3D Spatial Result</span>
            </div>
          </div>
        </div>

        {/* Global Error Notice */}
        {error && (
          <div className="studio-error-banner" role="alert">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <p className="error-title">Inference Notice</p>
              <p className="error-text">{error}</p>
            </div>
          </div>
        )}

        {/* STEP 1: CAPTURE & UPLOAD */}
        <div className="workspace-card step-card-panel">
          <div className="panel-header-strip">
            <div className="panel-title-group">
              <span className="step-tag-pill">STEP 01</span>
              <h3 className="panel-title">Your Room Photos</h3>
            </div>
            <span className="photo-counter-badge">
              {photos.length} / {MAX_PHOTOS} Selected
            </span>
          </div>

          <p className="panel-description">
            Add 2 to 4 photos taken from different corners of your room (JPEG, PNG, or WebP).
          </p>

          {/* Dropzone Container */}
          <div
            className={`upload-dropzone ${isDraggingOver ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPT}
              multiple
              hidden
              onChange={addFiles}
            />

            <div className="dropzone-inner">
              <div className="dropzone-icon-orbit">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <p className="dropzone-primary-text">
                Drag & drop room photos here, or <span className="highlight-text">browse files</span>
              </p>
              <p className="dropzone-sub-text">
                Supports JPG, PNG, WebP • Max 10 MB each • 2 to 4 photos
              </p>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div className="upload-actions-bar">
            <button
              type="button"
              className="action-btn secondary-glass"
              onClick={() => fileInputRef.current?.click()}
              disabled={photos.length >= MAX_PHOTOS}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>Add Photos</span>
            </button>

            {/* Quick-load sample button for instant testing */}
            <button
              type="button"
              className="action-btn sample-load-btn"
              onClick={loadSampleRoom}
              disabled={loadingSample || loading !== ''}
              title="Loads real multi-angle bedroom photos with matched redesign results"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span>{loadingSample ? 'Loading Demo Rooms...' : 'Load Sample Rooms (Angle 1 & 2)'}</span>
            </button>
          </div>

          {/* Live Camera Integration */}
          <div className="camera-section-box">
            <CameraCapture onCapture={addPhoto} disabled={photos.length >= MAX_PHOTOS} />
          </div>

          {/* Thumbnail Gallery */}
          {photos.length > 0 && (
            <div className="thumbnails-wrapper">
              <h4 className="thumbs-title">Captured Room Angles ({photos.length})</h4>
              <div className="thumbs-grid">
                {photos.map((photo, index) => (
                  <div
                    key={photo.preview}
                    className={`thumb-item ${selectedPhotoIndex === index ? 'selected-thumb' : ''}`}
                    onClick={() => setSelectedPhotoIndex(index)}
                  >
                    <img src={photo.preview} alt={`Room Angle ${index + 1}`} />
                    <div className="thumb-overlay">
                      <span className="angle-tag">
                        Angle #{index + 1} {index === 0 ? '(Main)' : ''}
                      </span>
                      {photo.size && <span className="size-tag">{photo.size}</span>}
                      <button
                        type="button"
                        className="thumb-remove-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          removePhoto(index);
                        }}
                        title="Remove photo"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analyze CTA */}
          <div className="analyze-action-wrapper">
            <button
              type="button"
              className="btn-primary-glow large-btn"
              disabled={photos.length < MIN_PHOTOS || loading !== ''}
              onClick={onAnalyze}
            >
              {loading === 'analyzing' ? (
                <>
                  <span className="spinner-orbit" />
                  <span>Scanning Room Geometry... (up to 1 min)</span>
                </>
              ) : (
                <>
                  <span>Analyze My Room</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
            {photos.length < MIN_PHOTOS && (
              <p className="photo-requirement-hint">
                Please add at least {MIN_PHOTOS} photos to initialize multi-view spatial analysis.
              </p>
            )}
          </div>
        </div>

        {/* STEP 2: WHAT AI FOUND & DESIGN CONTROLS */}
        {room && (
          <div className="workspace-card step-card-panel active-step-glow">
            <div className="panel-header-strip">
              <div className="panel-title-group">
                <span className="step-tag-pill active-pill">STEP 02</span>
                <h3 className="panel-title">AI Spatial Telemetry</h3>
              </div>
              {analysis?.mock && (
                <span className="mock-badge" title="Running in simulated environment">
                  Simulation / Mock Mode
                </span>
              )}
            </div>

            {/* Spatial Telemetry Grid */}
            <div className="telemetry-grid">
              {/* Room Type */}
              <div className="telemetry-card">
                <span className="telemetry-label">Classified Space</span>
                <div className="telemetry-val-group">
                  <span className="telemetry-val capital">{room.roomType || 'Living Area'}</span>
                  {room.roomTypeConfidence && (
                    <span className="conf-pill">{(room.roomTypeConfidence * 100).toFixed(0)}% Conf</span>
                  )}
                </div>
              </div>

              {/* Dimensions */}
              <div className="telemetry-card">
                <span className="telemetry-label">Estimated Dimensions</span>
                <div className="telemetry-val-group">
                  <span className="telemetry-val">
                    {room.dimensions?.widthM ?? 4.0}m × {room.dimensions?.lengthM ?? 3.5}m × {room.dimensions?.heightM ?? 2.7}m
                  </span>
                </div>
              </div>

              {/* Wall Surface */}
              <div className="telemetry-card">
                <span className="telemetry-label">Current Wall Surface</span>
                <div className="telemetry-swatch-row">
                  <span
                    className="color-swatch-chip"
                    style={{ backgroundColor: room.walls?.color || '#e5e7eb' }}
                  />
                  <span className="telemetry-val">{room.walls?.colorName || 'Neutral'}</span>
                </div>
              </div>

              {/* Floor Surface */}
              <div className="telemetry-card">
                <span className="telemetry-label">Current Flooring</span>
                <div className="telemetry-swatch-row">
                  <span
                    className="color-swatch-chip"
                    style={{ backgroundColor: room.floor?.color || '#94a3b8' }}
                  />
                  <span className="telemetry-val capital">{room.floor?.material || 'Hardwood'}</span>
                </div>
              </div>
            </div>

            {/* Furniture Detected Chips */}
            <div className="detected-furniture-box">
              <span className="section-mini-heading">Identified Furniture Elements:</span>
              <div className="furniture-chips-list">
                {(room.furniture ?? []).length > 0 ? (
                  room.furniture.map((item) => (
                    <span key={item.id} className="furniture-item-chip">
                      <span className="chip-indicator" />
                      <span className="capital">{item.type}</span>
                      {item.sizeM && (
                        <span className="chip-dims">
                          ({item.sizeM.w}m × {item.sizeM.d}m)
                        </span>
                      )}
                    </span>
                  ))
                ) : (
                  <span className="furniture-none">No large furniture detected</span>
                )}
              </div>
            </div>

            {/* Uncertainties / Notes */}
            {room.uncertainties && room.uncertainties.length > 0 && (
              <div className="uncertainties-callout">
                <span className="uncertainty-title">Analysis Observations:</span>
                <ul>
                  {room.uncertainties.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* STEP 3 DESIGN CONTROLS */}
            <div className="customization-divider" />

            <div className="panel-title-group">
              <span className="step-tag-pill active-pill">CUSTOMIZE</span>
              <h3 className="panel-title">Select Target Angle & Style</h3>
            </div>
            <p className="panel-description">
              Choose which room angle to redesign, then select curated aesthetics or type custom instructions.
            </p>

            {/* Target Angle Selector */}
            {photos.length > 1 && (
              <div className="target-angle-selector-box">
                <span className="controls-label">Select Photo Angle to Redesign:</span>
                <div className="angle-picker-grid">
                  {photos.map((p, idx) => (
                    <button
                      key={p.preview}
                      type="button"
                      className={`angle-picker-card ${selectedPhotoIndex === idx ? 'active' : ''}`}
                      onClick={() => selectAngle(idx)}
                    >
                      <div className="angle-picker-img-wrap">
                        <img src={p.preview} alt={`Angle ${idx + 1}`} />
                        <span className="angle-picker-badge">Angle #{idx + 1}</span>
                      </div>
                      <div className="angle-picker-info">
                        <span className="angle-picker-title">
                          {idx === 0 ? 'Angle 1 (Headboard View)' : 'Angle 2 (Desk & Window View)'}
                        </span>
                        <span className="angle-picker-hint">
                          {idx === 0 ? 'Pairs with Modern Sky Blue' : 'Pairs with Sage Green Sanctuary'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Style Presets */}
            <div className="controls-group">
              <span className="controls-label">Design Aesthetics:</span>
              <div className="presets-wrap">
                {STYLE_PRESETS.map((style) => (
                  <button
                    key={style.label}
                    type="button"
                    className="preset-chip-btn"
                    onClick={() => applyStylePreset(style.prompt)}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Wall Color Options */}
            <div className="controls-group">
              <span className="controls-label">Wall Palette Choices:</span>
              <div className="color-palette-wrap">
                {COLOR_PALETTES.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    className="color-chip-btn"
                    onClick={() => applyColor(color.promptColor)}
                  >
                    <span className="color-circle" style={{ backgroundColor: color.hex }} />
                    <span>{color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Decor & Lighting Chips */}
            <div className="controls-group">
              <span className="controls-label">Accent Decor & Atmosphere:</span>
              <div className="furniture-chips-wrap">
                {FURNITURE_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className="decor-chip-btn"
                    onClick={() => addFurnitureChip(chip)}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt Input */}
            <div className="prompt-input-wrapper">
              <div className="prompt-header-row">
                <label htmlFor="design-instruction" className="prompt-label">
                  AI Design Instructions (Angle #{selectedPhotoIndex + 1})
                </label>
                <button
                  type="button"
                  className="quick-sample-prompt"
                  onClick={() => setInstruction(EXAMPLE_PROMPTS[selectedPhotoIndex] || EXAMPLE_PROMPTS[0])}
                >
                  Insert Preset for Angle #{selectedPhotoIndex + 1}
                </button>
              </div>

              <textarea
                id="design-instruction"
                rows={4}
                maxLength={500}
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="Example: Make it modern, change the walls to soft light blue, add warm lighting and plants..."
                className="spatial-textarea"
              />

              <div className="prompt-char-count">
                <span>{instruction.length} / 500 characters</span>
              </div>
            </div>

            {/* Redesign Action */}
            <div className="redesign-action-wrapper">
              <button
                type="button"
                className="btn-primary-glow large-btn"
                disabled={!instruction.trim() || loading !== ''}
                onClick={() => onDesign(selectedPhotoIndex)}
              >
                {loading === 'designing' ? (
                  <>
                    <span className="spinner-orbit" />
                    <span>Synthesizing Design & 3D Spatial Geometry...</span>
                  </>
                ) : (
                  <>
                    <span>Redesign Angle #{selectedPhotoIndex + 1}</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: RESULT & 3D SPATIAL VIEWER */}
        {design && (
          <div className="workspace-card step-card-panel result-panel-glow">
            <div className="panel-header-strip">
              <div className="panel-title-group">
                <span className="step-tag-pill success-pill">OUTPUT</span>
                <h3 className="panel-title">Synthesized Spatial Transformation</h3>
              </div>
              <div className="result-actions-top">
                {photos.length > 1 && (
                  <button
                    type="button"
                    className="action-btn sample-load-btn"
                    onClick={() => {
                      const nextAngle = selectedPhotoIndex === 0 ? 1 : 0;
                      selectAngle(nextAngle);
                      onDesign(nextAngle);
                    }}
                    disabled={loading !== ''}
                  >
                    <span>Redesign Other Angle ({selectedPhotoIndex === 0 ? 'Angle #2' : 'Angle #1'})</span>
                  </button>
                )}
                <button
                  type="button"
                  className="action-btn secondary-glass"
                  onClick={onStartOver}
                >
                  <span>Start New Room</span>
                </button>
              </div>
            </div>

            {/* AI Understanding Summary Banner */}
            {design.modifications?.summary && (
              <div className="ai-summary-banner">
                <div className="ai-sparkle-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8cf7f0" strokeWidth="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </div>
                <div>
                  <span className="summary-title">AI Interpretation (Angle #{selectedPhotoIndex + 1}):</span>
                  <p className="summary-text">{design.modifications.summary}</p>
                </div>
              </div>
            )}

            {/* Interactive Split Slider for Result Comparison */}
            <div className="result-interactive-slider-box">
              <span className="section-mini-heading">
                Drag to Compare Angle #{selectedPhotoIndex + 1}:
              </span>
              <div
                ref={resultSliderRef}
                className="slider-viewport result-viewport-framed"
                onMouseDown={(e) => {
                  handleResultSliderMove(e.clientX);
                  setIsDraggingResultSlider(true);
                }}
                onTouchStart={(e) => {
                  if (e.touches[0]) handleResultSliderMove(e.touches[0].clientX);
                  setIsDraggingResultSlider(true);
                }}
              >
                {/* AFTER IMAGE */}
                {resolvedResultImage ? (
  <img
    src={resolvedResultImage}
    alt="AI Redesigned Result"
    className="slider-image after-layer"
  />
) : (
  <div className="slider-image after-layer result-unavailable">
    Actual AI-generated image is unavailable.
  </div>
)}
                {/* BEFORE IMAGE (clipped) */}
                <div
                  className="slider-clip-layer"
                  style={{ clipPath: `polygon(0 0, ${resultSliderPos}% 0, ${resultSliderPos}% 100%, 0 100%)` }}
                >
                  <img
                    src={resolvedOriginalImage}
                    alt="Original Camera Angle"
                    className="slider-image before-layer"
                  />
                </div>

                {/* Floating Badges */}
                <div className="floating-badge badge-before" style={{ opacity: resultSliderPos > 15 ? 1 : 0.2 }}>
                  <span>ORIGINAL ANGLE #{selectedPhotoIndex + 1}</span>
                </div>
               {resolvedResultImage && (
  <div className="floating-badge badge-after" style={{ opacity: resultSliderPos < 85 ? 1 : 0.2 }}>
    <span>AI REIMAGINED</span>
  </div>
)}

                {/* Draggable Divider Handle */}
                <div
                  className={`slider-divider ${isDraggingResultSlider ? 'is-active' : ''}`}
                  style={{ left: `${resultSliderPos}%` }}
                >
                  <div className="divider-line" />
                  <div className="divider-handle">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Side-by-side Comparative Cards */}
            <div className="result-images-grid">
              <div className="result-image-card">
                <div className="result-card-header">
                  <span className="result-badge original">Before: Angle #{selectedPhotoIndex + 1} (Original Space)</span>
                </div>
                <div className="result-image-frame">
                  <img
                    src={resolvedOriginalImage}
                    alt="Original room photo"
                    className="result-img"
                  />
                </div>
              </div>

              <div className="result-image-card">
                <div className="result-card-header">
              <span className="result-badge transformed">
  {resolvedResultImage ? 'After: AI Spatial Redesign' : 'After: No Generated Image'}
</span>
                </div>
                <div className="result-image-frame">
                {resolvedResultImage ? (
  <img
    src={resolvedResultImage}
    alt="AI-generated redesigned room"
    className="result-img"
  />
) : (
  <p className="result-unavailable">
    No AI-generated image is available. Please try again later.
  </p>
)}
                </div>
              </div>
            </div>

            {/* 3D Spatial Interactive Orbit Viewer */}
            <div className="interactive-3d-box">
              <div className="viewer-title-row">
                <div className="viewer-heading-group">
                  <h4 className="viewer-title">Interactive 3D Spatial Geometry</h4>
                  <p className="viewer-sub">
                    Explore the reconstructed room coordinates, lighting tones, and furniture layout in 3D WebGL orbit.
                  </p>
                </div>
              </div>

             <Suspense
  fallback={
    <div className="result-unavailable">
      Loading 3D room viewer...
    </div>
  }
>
  <RoomViewer
    room={design.room || room}
    modifications={design.modifications}
  />
</Suspense>
            </div>

            {/* Reset / Start Over CTA */}
            <div className="start-over-wrapper">
              <button
                type="button"
                className="btn-secondary-ghost"
                onClick={onStartOver}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                <span>Reset and Redesign Another Room</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
