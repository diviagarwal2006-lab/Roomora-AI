# Roomora-AI

**AI-powered room redesign and spatial visualization.**

Roomora-AI is a web application that analyzes uploaded room photos, understands natural-language redesign instructions, and generates redesigned room images using AI.

It also provides an interactive 3D preview based on estimated room dimensions and detected furniture.

## Features

- **Room Analysis:** Upload 2–4 room photos for AI-powered analysis.
- **Natural-Language Instructions:** Describe the changes you want in your room.
- **AI Image Editing:** Generate redesigned room images using FLUX.1 Kontext.
- **Furniture and Layout Awareness:** Attempts to preserve existing furniture and room layout.
- **Interactive 3D Preview:** Explore an approximate 3D reconstruction of the room.
- **Lighting Controls:** Switch between warm, neutral, and cool lighting.
- **Design Workspace:** Preview original and redesigned spaces.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Backend | Node.js, Express 5 |
| AI Text Processing | Google Gemini |
| AI Image Editing | Hugging Face FLUX.1 Kontext |
| 3D Visualization | Three.js, React Three Fiber, Drei |
| Database and Storage | Supabase |
| Image Processing | Sharp |

## Project Structure

```text
Roomora-AI/
├── backend/
│   ├── src/
│   │   ├── ai/
│   │   ├── db/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── utils/
│   ├── scripts/
│   └── demo/
├── frontend/
│   ├── public/
│   │   └── samples/
│   └── src/
│       ├── components/
│       ├── utils/
│       ├── App.jsx
│       └── api.js
├── contracts/
├── test-files/
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Supabase project
- Google Gemini API key
- Hugging Face access token

### 1. Clone the repository

```bash
git clone https://github.com/diviagarwal2006-lab/ai-room-redesign.git
cd Roomora-AI
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder using `.env.example` as a template.

Configure the required environment variables before starting the backend.

Start the development server:

```bash
npm run dev
```

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite.

## Environment Variables

Configure these variables in `backend/.env`:

| Variable | Purpose |
|---|---|
| `PORT` | Backend server port |
| `AI_MODE` | Selects real or mock AI mode |
| `FRONTEND_URL` | Allowed frontend origin |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Supabase server-side secret |
| `SUPABASE_BUCKET` | Supabase storage bucket |
| `GEMINI_API_KEY` | Gemini API authentication |
| `HF_TOKEN` | Hugging Face authentication |

Use your own credentials. Never commit `.env` files or expose API keys publicly.
Supabase configuration is optional. AI credentials are needed for the corresponding real AI features. Keep all secrets in backend/.env, never in the frontend or Git repository.

## Available Scripts

### Backend

```bash
npm run dev
npm start
npm run ai-test
```

### Frontend

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Known Limitations

- The 3D room reconstruction is an approximation based on AI-estimated spatial information.
- AI image editing may occasionally alter small details or fail to preserve every object exactly.
- Image generation depends on Hugging Face Space availability and free-tier usage limits.
- Successful room analysis does not guarantee successful image generation.
- The application requires internet connectivity for external AI and database services.

## Project Goal

Roomora-AI explores how AI-powered image editing, natural-language instructions, and 3D visualization can work together to make interior redesign more accessible.

## License

To be added.