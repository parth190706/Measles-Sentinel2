# Measles Sentinel

AI-assisted rash screening platform that analyzes uploaded skin images using a TensorFlow.js Teachable Machine model to screen for measles, monkeypox, or normal conditions.

## Run & Operate

- `pnpm --filter @workspace/measles-sentinel run dev` — run the frontend (port 23035)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, Lucide React
- Auth/DB/Storage: Firebase (Auth, Firestore, Storage)
- AI: TensorFlow.js + Teachable Machine (`@teachablemachine/image`)
- Routing: Wouter

## Where things live

- `artifacts/measles-sentinel/src/` — entire frontend app
- `artifacts/measles-sentinel/src/lib/firebase.ts` — Firebase config
- `artifacts/measles-sentinel/src/lib/aiService.ts` — TensorFlow.js model loading & prediction
- `artifacts/measles-sentinel/src/lib/firestoreService.ts` — Firestore read/write
- `artifacts/measles-sentinel/src/lib/storageService.ts` — Firebase Storage upload
- `artifacts/measles-sentinel/src/contexts/AuthContext.tsx` — Firebase Auth context
- `artifacts/measles-sentinel/src/contexts/ScanContext.tsx` — scan session state
- `artifacts/measles-sentinel/src/pages/` — all page components
- `artifacts/measles-sentinel/public/model/` — **place your model.json, metadata.json, weights.bin here**

## AI Model Setup (CRITICAL)

Place your exported Teachable Machine files here:
```
artifacts/measles-sentinel/public/model/model.json
artifacts/measles-sentinel/public/model/metadata.json
artifacts/measles-sentinel/public/model/weights.bin
```

The model expects 3 classes: `measles`, `monkeypox`, `normal`

## Architecture decisions

- Firebase handles auth, database, and file storage — no backend needed for user data
- TensorFlow.js runs entirely in the browser — no server-side inference
- Model files are served as static assets from `public/model/`
- Guest mode uses Firebase anonymous auth so reports work without signup
- Scan sessions are held in React context (not persisted) until saved to Firestore

## Firebase Setup Required

In Firebase console you must enable:
1. Authentication → Email/Password + Google providers
2. Firestore Database (start in test mode, then secure rules)
3. Storage (for image uploads)

Firestore rules (production):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /reports/{reportId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
  }
}
```

## User preferences

- This is an AI-assisted screening app, NOT a medical diagnosis platform
- Every major screen must show: "AI-assisted screening only. Consult a healthcare professional for medical advice."
- Dark blue + cyan + white color palette
- Glassmorphism + glow effects aesthetic

## Gotchas

- Model files MUST be in `public/model/` — not `src/`
- The `weights.bin` filename must match exactly what `model.json` references
- Firebase Storage requires CORS to be configured for production
- Google Sign-In requires the production domain to be added to Firebase authorized domains
