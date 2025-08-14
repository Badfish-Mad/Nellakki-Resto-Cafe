# TrailSync

Record and share rides and hikes with live location, group syncing, nearby users, photos and SOS.

## Quick start

1. Install deps

```bash
npm install
```

2. Setup Firebase

- Create a Firebase project
- Enable Google Authentication (Web)
- Create a Web App and copy config
- Create `.env` from `.env.example` and paste your keys

3. Run

```bash
npm run dev
```

## Features

- Google login
- Live location map (Leaflet + OSM)
- Record routes (hill, mountain, forest, unknown)
- Share live routes via public link
- SOS alert
- Presence and nearby users (prototype)
- Groups and fellow rider syncing (scaffold)

## Tech

- React + Vite + TypeScript
- Tailwind CSS v4
- Firebase (Auth, Firestore, Storage)
- Leaflet / React-Leaflet
- Zustand
