import { useMemo, useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Size [width, depth, height] in meters for furniture we add
const SIZES = {
  bed: [1.6, 2, 0.5],
  sofa: [2, 0.9, 0.8],
  chair: [0.5, 0.5, 0.9],
  table: [1.2, 0.8, 0.75],
  desk: [1.2, 0.6, 0.75],
  wardrobe: [1.2, 0.6, 2],
  shelf: [0.8, 0.3, 1.8],
  tv: [1, 0.1, 0.6],
  lamp: [0.3, 0.3, 1.5],
  plant: [0.5, 0.5, 1],
  rug: [2, 1.4, 0.02],
  curtain: [1.2, 0.1, 2],
  other: [0.5, 0.5, 0.5],
};

const COLORS = {
  plant: '#34d399',
  rug: '#d97706',
  lamp: '#fbbf24',
  bed: '#60a5fa',
  sofa: '#818cf8',
  desk: '#94a3b8',
  chair: '#38bdf8',
  wardrobe: '#78716c',
};

const LIGHT_COLORS = {
  warm: '#ffe4b5',
  neutral: '#f0f9ff',
  cool: '#a5f3fc',
};

const CORNERS = [
  [0.08, 0.08],
  [0.92, 0.08],
  [0.08, 0.92],
  [0.92, 0.92],
];

const NEAR_WALL = {
  north: [0.5, 0.1],
  south: [0.5, 0.9],
  east: [0.9, 0.5],
  west: [0.1, 0.5],
};

function place(placement, n, windows) {
  if (placement === 'corners') return CORNERS[n % 4];
  if (placement === 'center') return [0.5, 0.5];
  if (placement === 'near_window') return NEAR_WALL[windows?.[0]?.wall] ?? [0.5, 0.5];
  return [((n % 5) + 1) / 6, 0.08];
}

function applyModifications(room, mods) {
  if (!room) return null;
  if (!mods) return room;

  const next = {
    ...room,
    walls: mods.walls ? { ...room.walls, ...mods.walls } : room.walls,
    floor: mods.floor ? { ...room.floor, ...mods.floor } : room.floor,
    furniture: (room.furniture ?? []).filter((item) => !(mods.removeFurniture ?? []).includes(item.id)),
    lightTone: mods.lighting?.tone ?? 'neutral',
  };

  let n = 0;
  for (const add of mods.addFurniture ?? []) {
    const qty = add.quantity || 1;
    for (let i = 0; i < qty; i++) {
      const [w, d, h] = SIZES[add.type] ?? SIZES.other;
      const [x, z] = place(add.placement, n, room.windows);
      next.furniture.push({
        id: `new-${n}-${i}`,
        type: add.type,
        color: COLORS[add.type] ?? '#94a3b8',
        position: { x, z },
        sizeM: { w, d, h },
      });
      n += 1;
    }
  }
  return next;
}

function Furniture({ item, W, L }) {
  const sizeM = item.sizeM ?? { w: 1, d: 1, h: 0.8 };
  const pos = item.position ?? { x: 0.5, z: 0.5 };
  const { w, d, h } = sizeM;
  const x = (clamp(pos.x, 0, 1) - 0.5) * W;
  const z = (clamp(pos.z, 0, 1) - 0.5) * L;

  if (item.type === 'plant') {
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.12, 0.3, 16]} />
          <meshStandardMaterial color="#8b5a2b" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.55, 0]} castShadow>
          <sphereGeometry args={[0.28, 16, 16]} />
          <meshStandardMaterial color={item.color || '#34d399'} roughness={0.5} />
        </mesh>
      </group>
    );
  }

  if (item.type === 'lamp') {
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 1.4, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <coneGeometry args={[0.2, 0.3, 16, 1, true]} />
          <meshStandardMaterial color="#fef08a" emissive="#fef08a" emissiveIntensity={0.6} />
        </mesh>
        <pointLight position={[0, 1.3, 0]} intensity={1.5} distance={3} color="#fef08a" />
      </group>
    );
  }

  const boxW = clamp(w, 0.05, 4);
  const boxH = clamp(h, 0.02, 3);
  const boxD = clamp(d, 0.05, 4);

  return (
    <mesh position={[x, boxH / 2, z]} castShadow receiveShadow>
      <boxGeometry args={[boxW, boxH, boxD]} />
      <meshStandardMaterial
        color={item.color || '#64748b'}
        roughness={0.4}
        metalness={0.1}
      />
    </mesh>
  );
}

function RoomMesh({ room }) {
  if (!room) return null;
  const dim = room.dimensions ?? {};
  const W = clamp(dim.widthM ?? 4, 2, 12);
  const L = clamp(dim.lengthM ?? 3.5, 2, 12);
  const H = clamp(dim.heightM ?? 2.7, 2, 4);

  // The south wall is left out so camera can look into the room
  const walls = [
    { name: 'north', pos: [0, H / 2, -L / 2], rotY: 0, len: W },
    { name: 'west', pos: [-W / 2, H / 2, 0], rotY: Math.PI / 2, len: L },
    { name: 'east', pos: [W / 2, H / 2, 0], rotY: -Math.PI / 2, len: L },
  ];

  const floorColor = room.floor?.color ?? '#1e293b';
  const wallColor = room.walls?.color ?? '#334155';

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[W, L]} />
        <meshStandardMaterial color={floorColor} roughness={0.3} metalness={0.05} />
      </mesh>

      {/* Walls */}
      {walls.map((wall) => (
        <group key={wall.name} position={wall.pos} rotation={[0, wall.rotY, 0]}>
          <mesh position={[0, 0, -0.05]} receiveShadow>
            <boxGeometry args={[wall.len + 0.2, H, 0.1]} />
            <meshStandardMaterial color={wallColor} roughness={0.6} />
          </mesh>
          {(room.windows ?? [])
            .filter((win) => win.wall === wall.name)
            .map((win, i) => (
              <mesh key={`window-${i}`} position={[0, 1.5 - H / 2, 0.01]}>
                <boxGeometry
                  args={[
                    clamp(win.widthM ?? 1.2, 0.4, wall.len * 0.8),
                    clamp(win.heightM ?? 1.3, 0.4, H * 0.8),
                    0.02,
                  ]}
                />
                <meshStandardMaterial
                  color="#8cf7f0"
                  emissive="#8cf7f0"
                  emissiveIntensity={0.25}
                  roughness={0.1}
                  transparent
                  opacity={0.8}
                />
              </mesh>
            ))}
          {(room.doors ?? [])
            .filter((door) => door.wall === wall.name)
            .map((door, i) => (
              <mesh key={`door-${i}`} position={[0, clamp(door.heightM ?? 2, 1.5, 2.5) / 2 - H / 2, 0.01]}>
                <boxGeometry
                  args={[
                    clamp(door.widthM ?? 0.9, 0.6, 1.5),
                    clamp(door.heightM ?? 2, 1.5, 2.5),
                    0.02,
                  ]}
                />
                <meshStandardMaterial color="#475569" roughness={0.5} />
              </mesh>
            ))}
        </group>
      ))}

      {/* Furniture */}
      {(room.furniture ?? []).map((item) => (
        <Furniture key={item.id} item={item} W={W} L={L} />
      ))}
    </group>
  );
}

export default function RoomViewer({ room, modifications }) {
  const [view, setView] = useState('after');
  const [toneOverride, setToneOverride] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);

  const shown = useMemo(() => {
    if (!room) return null;
    const base = view === 'after' ? applyModifications(room, modifications) : { ...room, lightTone: 'neutral' };
    if (toneOverride) {
      return { ...base, lightTone: toneOverride };
    }
    return base;
  }, [view, room, modifications, toneOverride]);

  if (!room) {
    return (
      <div className="viewer-placeholder">
        <p>No 3D spatial data available yet. Analyze a room to generate a 3D preview.</p>
      </div>
    );
  }

  const dim = room.dimensions ?? {};
  const H = clamp(dim.heightM ?? 2.7, 2, 4);
  const size = Math.max(clamp(dim.widthM ?? 4, 2, 12), clamp(dim.lengthM ?? 3.5, 2, 12));
  const lightTone = shown?.lightTone ?? 'neutral';
  const lightColor = LIGHT_COLORS[lightTone] ?? '#ffffff';

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`spatial-viewer-container ${isFullscreen ? 'fullscreen-mode' : ''}`}
    >
      {/* Viewer Header Toolbar */}
      <div className="viewer-toolbar">
        <div className="viewer-pills">
          <button
            type="button"
            className={`spatial-pill-btn ${view === 'before' ? 'active' : ''}`}
            onClick={() => setView('before')}
          >
            <span className="dot before-dot" />
            Original Space
          </button>
          <button
            type="button"
            className={`spatial-pill-btn ${view === 'after' ? 'active' : ''}`}
            onClick={() => setView('after')}
          >
            <span className="dot after-dot" />
            AI Redesign
          </button>
        </div>

        <div className="viewer-controls-group">
          {/* Lighting tone selector */}
          <div className="tone-selector">
            <span className="tone-label">Light:</span>
            <button
              type="button"
              className={`tone-btn ${lightTone === 'warm' ? 'active' : ''}`}
              title="Warm Golden Light"
              onClick={() => setToneOverride('warm')}
            >
              Warm
            </button>
            <button
              type="button"
              className={`tone-btn ${lightTone === 'neutral' ? 'active' : ''}`}
              title="Neutral Daylight"
              onClick={() => setToneOverride('neutral')}
            >
              Day
            </button>
            <button
              type="button"
              className={`tone-btn ${lightTone === 'cool' ? 'active' : ''}`}
              title="Cool Cyan Light"
              onClick={() => setToneOverride('cool')}
            >
              Cool
            </button>
          </div>

          <button
            type="button"
            className="spatial-icon-btn"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Expand Fullscreen'}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {isFullscreen ? (
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              ) : (
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div className="spatial-canvas-wrapper">
        <Canvas
          shadows
          camera={{ position: [0, H * 1.35, size * 1.15], fov: 46 }}
          gl={{ antialias: true, alpha: true }}
        >
          {/* Cyberpunk / Architectural Spatial Grid */}
          <Grid
            position={[0, -0.01, 0]}
            args={[20, 20]}
            cellSize={0.5}
            cellThickness={0.7}
            cellColor="#1e293b"
            sectionSize={2}
            sectionThickness={1.2}
            sectionColor="#38bdf8"
            fadeDistance={25}
            fadeStrength={1.5}
          />

          {/* Lighting */}
          <ambientLight color={lightColor} intensity={0.9} />
          <directionalLight
            color={lightColor}
            position={[size * 0.8, H * 2.5, size * 0.9]}
            intensity={1.8}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight
            color="#8cf7f0"
            position={[-size * 0.5, H * 0.8, -size * 0.5]}
            intensity={0.6}
            distance={8}
          />

          <RoomMesh room={shown} />

          <OrbitControls
            enableDamping
            dampingFactor={0.06}
            maxPolarAngle={Math.PI / 2 - 0.05} // don't flip beneath floor
            minDistance={1.5}
            maxDistance={size * 3}
            target={[0, H * 0.35, 0]}
          />
        </Canvas>

        {/* Spatial HUD telemetry overlay */}
        <div className="spatial-hud-overlay">
          <div className="hud-badge">
            <span className="hud-ping" />
            <span className="hud-text">
              {dim.widthM ?? 4.0}m × {dim.lengthM ?? 3.5}m • {room.roomType || 'Space'}
            </span>
          </div>
          <div className="hud-mode-pill">
            {view === 'after' ? 'AI Generated Spatial Mesh' : 'Original Geometry'}
          </div>
        </div>
      </div>

      {/* Hint & Navigation Footer */}
      <div className="viewer-footer">
        <div className="viewer-tips">
          <span><kbd>Drag</kbd> Rotate Room</span>
          <span><kbd>Scroll</kbd> Zoom</span>
          <span><kbd>Right-Click / Shift</kbd> Pan</span>
        </div>
        <p className="viewer-disclaimer">
          Derived from multi-view AI computer vision estimates.
        </p>
      </div>
    </div>
  );
}