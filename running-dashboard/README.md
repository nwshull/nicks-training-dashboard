# Running Dashboard

A personal running analytics dashboard that connects to Strava. Track weekly mileage trends, pace by heart rate zone, and get AI-powered training insights from Claude.

## Features

- **Weekly Mileage & Effort** — bar + line chart of miles and relative effort
- **Pace Tracking** — average pace trends over time
- **Heart Rate Zone Analysis** — pace per zone, zone distribution over time
- **Trend Lines** — rolling averages and linear regression on all key metrics
- **AI Training Insights** — Claude analyzes your data and recommends run types, zone focus, and flags risks
- **Activity Tagging** — tag runs as stressed, sick, traveling, race day, etc.

## Quick Setup

```bash
git clone https://github.com/nwshull/nicks-training-dashboard.git
cd nicks-training-dashboard
./setup.sh
```

The setup script will walk you through everything.

> **Windows users:** `setup.sh` requires a bash shell. Use Git Bash (comes with Git for Windows) or WSL. Alternatively, follow the Manual Setup steps below.

Or do it manually:

## Manual Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Strava API app

1. Go to [https://www.strava.com/settings/api](https://www.strava.com/settings/api)
2. Create an application (name and website can be anything)
3. Set **Authorization Callback Domain** to `localhost`
4. Note your **Client ID** and **Client Secret**

### 3. Get an Anthropic API key (optional)

1. Go to [https://console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys)
2. Create an API key
3. This powers the AI training insights — the dashboard works without it

### 4. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in your values:

```
STRAVA_CLIENT_ID=your_client_id
STRAVA_CLIENT_SECRET=your_client_secret
NEXTAUTH_SECRET=any_random_string
NEXTAUTH_URL=http://localhost:3000
ANTHROPIC_API_KEY=sk-ant-...
```

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Connect with Strava**.

## Tech Stack

- Next.js 16 + React 19
- Recharts for data visualization
- NextAuth for Strava OAuth
- SQLite for caching zone data & activity tags
- Anthropic Claude for AI training analysis
