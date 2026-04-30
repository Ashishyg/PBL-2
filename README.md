<div align="center">

# 🎯 AI Lead Intelligence System

**An AI-powered B2B lead scoring and intelligence platform that analyzes companies in real-time using Large Language Models.**

Built with React · FastAPI · MongoDB · Groq (LLaMA 3.3 70B) · Tavily API

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)](https://python.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0+-47A248?logo=mongodb&logoColor=white)](https://mongodb.com)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Architecture](#-architecture)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🔍 Overview

The AI Lead Intelligence System is a full-stack web application that helps sales teams identify high-value B2B leads. Enter any company name and the system will:

1. **Scrape real-time data** from the web using Tavily API
2. **Analyze signals** (hiring trends, growth, funding, market position) using LLaMA 3.3 70B via Groq
3. **Calculate a deterministic lead score** (0-100) with confidence intervals
4. **Classify the lead** as High Value, Medium, or Low
5. **Generate actionable sales insights** and outreach strategies

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend (Vite)                │
│   Landing Page → Login → Dashboard → Analysis Views    │
└──────────────────────┬──────────────────────────────────┘
                       │ REST API (Axios)
┌──────────────────────▼──────────────────────────────────┐
│                 FastAPI Backend (server.py)              │
│   Auth (JWT) · Rate Limiting · CORS · Premium Gating    │
├─────────────┬───────────────┬───────────────────────────┤
│ data_fetch  │   analysis    │      scoring              │
│ (Tavily)    │ (Groq LLM)   │ (Rule-based 0-100)        │
├─────────────┴───────────────┴───────────────────────────┤
│              MongoDB (pymongo)                           │
│   users · leads · tracked_companies                      │
└─────────────────────────────────────────────────────────┘
```

---

## ✨ Features

### Free Tier
- 🔍 **Real-time company analysis** — 3 analyses per day
- 🤖 **AI-powered insights** — Hiring, growth, funding, market position
- 📊 **Lead scoring** — Deterministic 0-100 score with breakdown
- 🏢 **Firmographic extraction** — Industry, employees, headquarters
- 🏆 **Competitor discovery** — Top 3 competitors identified
- 📥 **CSV export** — Download your analyzed leads
- 🔎 **Search & filter** — Sort leads by score, category, date
- ☁️ **CRM sync buttons** — Salesforce & HubSpot mock integration
- 🎨 **3 themes** — Standard Dark, Clean Light, Midnight Obsidian

### Premium Tier
- ♾️ **Unlimited analyses**
- 📧 **AI outreach email generation**
- 👥 **Contact discovery** via Tavily Advanced
- 📊 **Performance analytics dashboard** with charts
- 📋 **Bulk analysis** — Analyze multiple companies at once
- 🔔 **Company tracking / monitoring**
- 💡 **Smart service recommendations**

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19, Vite 8, Recharts | SPA with glassmorphic UI |
| **Styling** | Vanilla CSS (custom design system) | Deep space theme with 3 themes |
| **Backend** | FastAPI, Uvicorn | REST API with JWT auth |
| **AI/LLM** | Groq (LLaMA 3.3-70B-Versatile) | NLP analysis & text generation |
| **Data** | Tavily API | Real-time web scraping |
| **Database** | MongoDB (pymongo) | Document store for leads & users |
| **Auth** | python-jose (JWT) | Stateless authentication |

---

## 📁 Project Structure

```
AI-Lead-Intelligence/
│
├── server.py              # FastAPI app — all REST API endpoints
├── main.py                # Pipeline controller — orchestrates analysis
├── data_fetch.py          # Tavily API integration — web scraping
├── analysis.py            # Groq LLM integration — NLP extraction
├── scoring.py             # Deterministic lead scoring algorithm
├── database.py            # MongoDB CRUD operations
├── premium_features.py    # Premium: contacts, outreach, recommendations
│
├── requirements.txt       # Python dependencies
├── .env.example           # Environment variable template
├── .gitignore             # Git exclusions
├── README.md              # This file
├── LICENSE                # MIT License
│
└── frontend/              # React SPA
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx                     # React entry point
        ├── App.jsx                      # Router & layout
        ├── index.css                    # Design system (all themes)
        │
        ├── api/
        │   └── client.js                # Axios API client
        │
        ├── context/
        │   └── AuthContext.jsx           # Auth state management
        │
        ├── pages/
        │   ├── LoginPage.jsx            # Landing page & auth
        │   └── DashboardPage.jsx        # Main dashboard
        │
        └── components/
            ├── Sidebar.jsx              # Nav sidebar
            ├── Header.jsx               # Top header
            ├── HowItWorks.jsx           # Onboarding guide
            ├── InsightCard.jsx          # Signal display card
            ├── ScoreGauge.jsx           # Animated score gauge
            ├── BreakdownChart.jsx       # Score breakdown bars
            ├── StrategyPanel.jsx        # Sales strategy view
            ├── LeadHistory.jsx          # Lead table w/ search/filter
            ├── OutreachPanel.jsx        # AI email generation (Premium)
            ├── BulkAnalysis.jsx         # Bulk analysis (Premium)
            ├── AnalyticsDashboard.jsx   # Charts & analytics (Premium)
            ├── TrackedLeads.jsx         # Company monitoring (Premium)
            ├── ProfileSettingsPanel.jsx # Settings & theme picker
            └── FeatureCards.jsx         # (Legacy — unused)
```

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+**
- **Node.js 18+** and npm
- **MongoDB** (local or Atlas)
- API keys for:
  - [Groq](https://console.groq.com/) — Free tier available
  - [Tavily](https://tavily.com/) — Free tier available

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/AI-Lead-Intelligence.git
cd AI-Lead-Intelligence
```

### 2. Backend setup

```bash
# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and add your real API keys:

```env
TAVILY_API_KEY=tvly-xxxxxxxxxxxx
GROQ_API_KEY=gsk_xxxxxxxxxxxx
MONGODB_URI=mongodb://localhost:27017
JWT_SECRET=your-secret-key-here
```

### 4. Frontend setup

```bash
cd frontend
npm install
cd ..
```

### 5. Start the application

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
uvicorn server:app --reload
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Open in browser

Navigate to `http://localhost:5173`

---

## 📡 API Reference

All endpoints are prefixed with `/api`. Protected endpoints require a `Bearer` token in the `Authorization` header.

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Create a new account | ❌ |
| POST | `/api/auth/login` | Login & get JWT token | ❌ |
| GET | `/api/user/profile` | Get current user profile | ✅ |
| POST | `/api/user/upgrade` | Upgrade to Premium tier | ✅ |

### Lead Analysis

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/analyze` | Analyze a single company | ✅ |
| POST | `/api/analyze/bulk` | Analyze multiple companies (Premium) | ✅ |
| GET | `/api/leads` | Get lead history | ✅ |
| GET | `/api/leads/count` | Get total lead count | ✅ |

### Premium Features

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/premium/contacts` | Discover company contacts | ✅ Premium |
| POST | `/api/premium/outreach` | Generate outreach email | ✅ Premium |
| POST | `/api/premium/recommendations` | Get smart recommendations | ✅ Premium |
| GET | `/api/analytics` | Get analytics dashboard data | ✅ Premium |
| POST | `/api/track` | Start tracking a company | ✅ Premium |
| DELETE | `/api/track` | Stop tracking a company | ✅ Premium |
| GET | `/api/track` | Get all tracked companies | ✅ Premium |

### Health

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/health` | Health check | ❌ |

---

## 🖼 Screenshots

> Screenshots can be added after deploying. Run the app locally and capture the landing page, dashboard, and analysis views.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
<b>Built with ❤️ for PBL Project</b>
</div>
