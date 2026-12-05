# ENERGY / Future Energy

A Vue 3 + Vite web app for energy equipment management — my final project for the Web Frontend Framework course.

**Stack:** Vue 3.5, Vite, Vue Router, Pinia, Axios, Element Plus

## What it does

- Home: WebGL energy planet, 4 energy scenarios (solar / wind / storage / hydrogen), efficiency gauge and stats
- Devices: full CRUD for energy devices, with search, filters, pagination and status toggle
- Cases & Sustainability: 4 real-world case pages and sustainability stats
- Data is served through a mocked Axios API and persisted in localStorage — no backend needed

## Run it

```bash
npm install
npm run dev      # open the URL shown in the terminal, usually http://localhost:5173
npm run build    # production build in dist/
```

Node 18+ required.

## Structure

- `src/views/` — 6 pages (Home, Device List, Device Form, Device Detail, Cases, Sustainability)
- `src/components/` — 8 reusable components (tables, forms, dialogs, gauge, planet canvas)
- `src/stores/deviceStore.js` — Pinia store: state, getters, CRUD actions, localStorage
- `src/api/` — Axios instance + mocked device/case APIs
- `src/router/index.js` — routes + navigation guards

## Why I'm applying to Grok for Builders

I build real Vue systems with Grok Build as my coding agent — this project is one of them. I want Ultra access to keep building with Grok Build, test new Grok models on multi-file Vue work, and give feedback on where the agent loses context in long projects.

Full project notes in Chinese: [README-CN.md](README-CN.md)
