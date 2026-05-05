# ⚡ CPU Scheduling Simulator

A production-grade, SaaS-quality CPU Scheduling Algorithms Simulator built with React 18 + Vite (frontend) and Node.js + Express (optional backend API). Visualizes FCFS, SJF, Priority, and Round Robin algorithms with real-time Gantt charts and performance metrics.

---

## 🖥️ Live Preview

> Deploy to Vercel in one command — see [Deployment](#-deployment) below.

---

## 📁 Project Structure

```
cpu-scheduler/
│
├── client/                          # React + Vite frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── algorithms/
│   │   │   ├── fcfs.js              # First Come First Serve
│   │   │   ├── sjf.js               # SJF Non-Preemptive + SRTF Preemptive
│   │   │   ├── priority.js          # Priority (NP + Preemptive)
│   │   │   └── roundRobin.js        # Round Robin (adjustable quantum)
│   │   ├── components/
│   │   │   ├── Dashboard.jsx        # Root layout + orchestration
│   │   │   ├── AlgorithmTabs.jsx    # Tab navigation + sub-mode chips
│   │   │   ├── ProcessTable.jsx     # Editable process input table
│   │   │   ├── GanttChart.jsx       # SVG Gantt timeline
│   │   │   ├── StatsCards.jsx       # Animated performance metric cards
│   │   │   ├── ResultsTable.jsx     # Process details table with bars
│   │   │   └── CompareView.jsx      # Side-by-side algorithm comparison
│   │   ├── hooks/
│   │   │   └── useScheduler.js      # Central state management hook
│   │   ├── utils/
│   │   │   └── helpers.js           # Shared utilities (validate, export, etc.)
│   │   ├── styles/
│   │   │   ├── global.css           # CSS variables, reset, typography
│   │   │   └── theme.css            # Component-level styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                          # Node.js + Express API (optional)
│   ├── controllers/
│   │   └── schedulerController.js   # Algorithm logic + request handlers
│   ├── routes/
│   │   └── simulate.js              # Express router
│   ├── index.js                     # Server entry point
│   └── package.json
│
├── package.json                     # Root monorepo scripts
├── vercel.json                      # Vercel deployment config
├── .gitignore
└── README.md
```

---

## ✅ Features

### Algorithms
| Algorithm | Mode | Details |
|---|---|---|
| **FCFS** | Non-preemptive | Arrival order; convoy effect possible |
| **SJF** | Non-preemptive | Shortest burst at each idle point |
| **SRTF** | Preemptive | Preempts on shorter job arrival |
| **Priority** | Non-preemptive | Lowest number = highest priority |
| **Priority** | Preemptive | Preempts when higher-priority job arrives |
| **Round Robin** | Preemptive | Adjustable time quantum (default: 2) |

### Outputs
- **Gantt Chart** — SVG timeline, color-coded, hover tooltips, responsive
- **Stats Cards** — Avg Wait Time, Avg Turnaround, Throughput, CPU Utilization (animated counters)
- **Process Table** — Per-process: arrival, burst, start, finish, TAT, WT with inline bars
- **Compare View** — All 6 algorithms on the same dataset, best highlighted in green

### Extra
- 🎲 Random process generator
- ↺ Full reset
- ⬇️ Export CSV + JSON
- 📱 Fully responsive (mobile-first)
- ✅ Input validation with friendly messages

---

## 🚀 Installation & Running Locally

### Prerequisites
- Node.js ≥ 18.0.0
- npm ≥ 9.0.0

### Option A — Frontend only (recommended for quick start)

```bash
# 1. Enter client directory
cd cpu-scheduler/client

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

### Option B — Full stack (frontend + API)

```bash
# Terminal 1 — Start the API server
cd cpu-scheduler/server
npm install
npm run dev
# API running at http://localhost:5000

# Terminal 2 — Start the React frontend
cd cpu-scheduler/client
npm install
npm run dev
# UI running at http://localhost:3000
```

---

### Option C — Monorepo (both in one command)

```bash
# From the root cpu-scheduler/ directory
npm install          # installs concurrently
npm run install:all  # installs client + server deps
npm run dev          # starts both simultaneously
```

---

## 🏗️ Production Build

```bash
cd client
npm run build
# Output in client/dist/
```

---

## ☁️ Deployment

### Vercel (Frontend — recommended, free)

```bash
# Option 1: CLI
npm install -g vercel
cd cpu-scheduler
vercel

# Option 2: GitHub integration
# 1. Push repo to GitHub
# 2. Go to https://vercel.com → Import Project
# 3. Set Root Directory: client
# 4. Build Command: npm run build
# 5. Output Directory: dist
# Deploy ✅
```

### Netlify (Alternative, free)

```bash
npm install -g netlify-cli
cd cpu-scheduler/client
npm run build
netlify deploy --prod --dir=dist
```

### Railway / Render (Full stack with API)

For the Express API server:
1. Create a new Web Service on [Railway](https://railway.app) or [Render](https://render.com)
2. Point to the `server/` directory
3. Start command: `node index.js`
4. Add environment variable: `PORT=5000`
5. Update CORS origin in `server/index.js` to your production frontend URL

---

## 🧠 Algorithm Notes

### FCFS
- Sorts by arrival time → runs to completion in order
- Handles idle gaps when CPU is free

### SJF Non-Preemptive
- At each scheduling point: pick minimum burst from ready queue
- Optimal for batch systems with known burst times

### SRTF (SJF Preemptive)
- Event-driven: only computes at arrivals and completions (not tick-by-tick)
- Provably optimal average waiting time

### Priority (both modes)
- Lower number = higher priority (configurable convention)
- Preemptive variant re-evaluates on every arrival

### Round Robin
- Proper queue ordering: newly arrived processes enqueued BEFORE re-adding the preempted process
- Jumps over idle gaps rather than simulating every tick

---

## 🎨 Design System

| Token | Value |
|---|---|
| Background | `#080c14` |
| Card | `#111827` |
| Accent Blue | `#3b82f6` |
| Accent Violet | `#8b5cf6` |
| Heading Font | Plus Jakarta Sans |
| Mono Font | JetBrains Mono |
| Border Radius | 14px (cards) |
| Grid | 8px base unit |

---

## 📡 API Reference (Server)

### `POST /api/simulate`
```json
{
  "algo": "SJF",
  "subMode": "preemptive",
  "processes": [
    { "pid": "P1", "at": 0, "bt": 6, "priority": 2 },
    { "pid": "P2", "at": 2, "bt": 4, "priority": 1 }
  ],
  "quantum": 2
}
```
**Response:** `{ gantt, results, metrics }`

### `POST /api/compare`
```json
{
  "processes": [...],
  "quantum": 3
}
```
**Response:** `{ results: [{ key, label, avgWT, avgTAT, throughput, cpuUtil }, ...] }`

### `GET /api/health`
```json
{ "status": "ok", "timestamp": "..." }
```

---

## 🧪 Test Data

Try this set to see all algorithms differ:

| PID | AT | BT | Priority |
|-----|----|----|----------|
| P1  | 0  | 8  | 3        |
| P2  | 1  | 4  | 1        |
| P3  | 2  | 9  | 4        |
| P4  | 3  | 5  | 2        |

---

## 📄 License

MIT — free to use for portfolio, academic, and commercial projects.
