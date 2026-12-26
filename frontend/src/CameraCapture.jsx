import { useEffect, useRef, useState } from 'react';

const MAX_SIDE = 1600; // shrink the picture to at most 1600 px

function describeError(error) {
  switch (error?.name) {
    case 'NotAllowedError':
      return 'Camera permission was denied. Allow the camera in your browser settings and try again.';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'No camera was found on this device.';
    case 'NotReadableError':
      return 'The camera is used by another app. Close it and try again.';
    default:
      return 'Could not start the camera. You can choose a photo instead.';
  }
}

// onCapture(file) is called with a JPEG file every time a photo is taken
export default function CameraCapture({ onCapture, disabled }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | starting | live
  const [facing, setFacing] = useState('environment'); // back camera on phones
  const [error, setError] = useState('');
  const [flash, setFlash] = useState(false);

  // Browsers only allow the live camera on https:// or localhost
  const available = window.isSecureContext && Boolean(navigator.mediaDevices?.getUserMedia);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  // Switch the camera off when this component disappears
  useEffect(() => stopCamera, []);

  async function startCamera(facingMode) {
    stopCamera();
    setError('');
    setStatus('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setFacing(facingMode);
      setStatus('live');
    } catch (err) {
      stopCamera();
      setStatus('idle');
      setError(describeError(err));
    }
  }

  function takePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    // Trigger visual shutter flash
    setFlash(true);
    setTimeout(() => setFlash(false), 200);

    const scale = Math.min(1, MAX_SIDE / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError('Could not take the photo. Please try again.');
          return;
        }
        onCapture(new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      },
      'image/jpeg',
      0.9
    );
  }

  if (!available) {
    return (
      <div className="camera-unsupported-note">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <span>Live camera requires HTTPS or localhost. Upload existing room photos below.</span>
      </div>
    );
  }

  return (
    <div className="camera-capture-wrapper">
      {/* Video viewfinder container */}
      <div className={`camera-viewfinder ${status !== 'idle' ? 'is-active' : ''} ${flash ? 'shutter-flash' : ''}`}>
        <video
          ref={videoRef}
          playsInline
          muted
          className="camera-video-feed"
        />

        {status === 'live' && (
          <div className="viewfinder-hud">
            {/* Viewfinder Target Reticles */}
            <span className="reticle top-left" />
            <span className="reticle top-right" />
            <span className="reticle bottom-left" />
            <span className="reticle bottom-right" />
            <div className="hud-center-crosshair">
              <span className="cross-h" />
              <span className="cross-v" />
            </div>
            <div className="camera-feed-badge">
              <span className="rec-dot" />
              <span>SPATIAL SCANNER ACTIVE • {facing === 'environment' ? 'REAR' : 'FRONT'}</span>
            </div>
          </div>
        )}
      </div>

      <div className="camera-actions-bar">
        {status === 'live' ? (
          <>
            <button
              type="button"
              className="action-btn primary-glow"
              disabled={disabled}
              onClick={takePhoto}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19 4h-3.5L14 2H10L8.5 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
              </svg>
              <span>Capture Frame</span>
            </button>
            <button
              type="button"
              className="action-btn secondary-glass"
              onClick={() => startCamera(facing === 'environment' ? 'user' : 'environment')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
              </svg>
              <span>Flip</span>
            </button>
            <button
              type="button"
              className="action-btn danger-glass"
              onClick={() => {
                stopCamera();
                setStatus('idle');
              }}
            >
              <span>Close</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            className="action-btn secondary-glass camera-trigger-btn"
            disabled={status === 'starting'}
            onClick={() => startCamera(facing)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span>{status === 'starting' ? 'Initializing Spatial Camera...' : 'Open Live Camera'}</span>
          </button>
        )}
      </div>

      {error && (
        <div className="camera-error-banner">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}