import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import healthRoutes from './routes/health.js';
import analyzeRoomRoutes from './routes/analyzeRoom.js';
import generateDesignRoutes from './routes/generateDesign.js';
import designRoutes from './routes/design.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors({ origin: config.frontendUrls }));
app.use(express.json({ limit: '100kb' }));

app.use('/api/health', healthRoutes);
app.use('/api/analyze-room', analyzeRoomRoutes);
app.use('/api/generate-design', generateDesignRoutes);
app.use('/api/design', designRoutes);

// Serve the built website (frontend/dist) if it exists, so one server hosts everything
const frontendDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');
if (existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
}

// These two MUST stay last
app.use(notFoundHandler);
app.use(errorHandler);

export default app;