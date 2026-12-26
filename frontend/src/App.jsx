import { useState } from 'react';
import { analyzeRoom, generateDesign } from './api.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import BeforeAfterSlider from './components/BeforeAfterSlider.jsx';
import Features from './components/Features.jsx';
import DesignWorkspace from './components/DesignWorkspace.jsx';
import FinalCTA from './components/FinalCTA.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  const [photos, setPhotos] = useState([]); // each: { file, preview, name, size }
  const [analysis, setAnalysis] = useState(null); // reply from /api/analyze-room
  const [instruction, setInstruction] = useState('');
  const [design, setDesign] = useState(null); // reply from /api/generate-design
  const [loading, setLoading] = useState(''); // '' | 'analyzing' | 'designing'
  const [error, setError] = useState('');

  async function handleAnalyze() {
    setError('');
    setLoading('analyzing');
    try {
      const data = await analyzeRoom(photos.map((photo) => photo.file));
      setAnalysis(data);
      setDesign(null);
    } catch (err) {
      setError(err.message || 'Failed to analyze room.');
    } finally {
      setLoading('');
    }
  }

  async function handleDesign(photoIndex = 0) {
    if (!analysis?.roomId) {
      setError('Room ID is missing. Please re-analyze your photos.');
      return;
    }
    setError('');
    setLoading('designing');
    try {
      const data = await generateDesign(analysis.roomId, instruction, photoIndex);
      if ((!data.originalImageUrl || data.originalImageUrl.includes('placehold.co')) && photos[photoIndex]?.preview) {
        data.originalImageUrl = photos[photoIndex].preview;
      }
      setDesign(data);
    } catch (err) {
      setError(err.message || 'Failed to generate design.');
    } finally {
      setLoading('');
    }
  }

  function startOver() {
    setPhotos([]);
    setAnalysis(null);
    setDesign(null);
    setInstruction('');
    setError('');
  }

  return (
    <div className="app-root">
      {/* Premium Minimal Navigation */}
      <Navbar onOpenStudio={() => {}} />

      {/* Main Landing Page Content */}
      <main>
        {/* The Visual Centerpiece Hero Section */}
        <Hero onStartDesigning={() => {}} />

        {/* 3-Step Process Guide */}
        <HowItWorks />

        {/* Interactive Before & After Transformation Slider */}
        <BeforeAfterSlider />

        {/* The Core Interactive Studio & 3D Viewer */}
        <DesignWorkspace
          photos={photos}
          setPhotos={setPhotos}
          analysis={analysis}
          instruction={instruction}
          setInstruction={setInstruction}
          design={design}
          loading={loading}
          error={error}
          onAnalyze={handleAnalyze}
          onDesign={handleDesign}
          onStartOver={startOver}
        />

        {/* Engineered Capabilities Grid */}
        <Features />

        {/* Final Radiant Call to Action */}
        <FinalCTA onStartDesigning={() => {}} />
      </main>

      {/* Minimalist Futuristic Footer */}
      <Footer />
    </div>
  );
}