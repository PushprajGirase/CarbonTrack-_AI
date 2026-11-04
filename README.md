<div align="center">

# 🌍 CarbonTrack AI

### *Democratizing the Carbon Economy — One Eco-Action at a Time*

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Python](https://img.shields.io/badge/Python-3.8%2B-3776AB?style=for-the-badge&logo=python)](https://python.org/)
[![Vite](https://img.shields.io/badge/Bundler-Vite-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=for-the-badge&logo=sqlite)](https://sqlite.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

> *"Empowering every individual to become a climate hero by turning their daily eco-friendly actions into real, tradable assets."*

🏆 **National Hackathon Winning Solution** | SDG 13 · SDG 7 · SDG 12

</div>

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Problem Statement](#-problem-statement)
3. [Solution](#-solution)
4. [System Architecture](#-system-architecture)
5. [Dataset & Emission Factors](#-dataset--emission-factors)
6. [Tools & Technologies](#-tools--technologies)
7. [Key Features & Insights](#-key-features--insights)
8. [How to Run the Project](#-how-to-run-the-project)
9. [API Reference](#-api-reference)
10. [Results & Conclusion](#-results--conclusion)
11. [Future Work](#-future-work)
12. [Author & Contact](#-author--contact)

---

## 🌐 Project Overview

**CarbonTrack AI** is a full-stack, AI-powered Carbon Credit Tracking and Marketplace platform. It bridges the gap between grassroots climate action and the multi-billion dollar carbon credit economy — an ecosystem that has historically been accessible only to large corporations.

The platform allows **individual users** to log eco-friendly activities (cycling, solar energy use, recycling, etc.), calculates their CO₂ savings using an **Explainable AI Engine** based on international emission standards, and converts those savings into **verified carbon credits** stored in a digital wallet. These credits can then be sold to **corporations** seeking to meet ESG (Environmental, Social, Governance) compliance goals through a built-in **P2P Marketplace**.

### SDG Alignment

| SDG | Goal | How CarbonTrack AI Contributes |
|-----|------|-------------------------------|
| 🌡️ SDG 13 | Climate Action | Incentivizes and quantifies grassroots emission reduction |
| ⚡ SDG 7 | Clean Energy | Rewards solar adoption and electricity savings |
| ♻️ SDG 12 | Responsible Consumption | Tracks and monetizes recycling and sustainable transport |

---

## ❗ Problem Statement

The global voluntary carbon credit market is valued at over **$900 billion**, yet **99% of people** — individuals who cycle to work, install solar panels, or diligently recycle — have **zero access** to it.

Current carbon credit systems are:

- **Centralized** — Controlled by large corporations and governments
- **Inaccessible** — No mechanism exists for individuals or small businesses to participate
- **Opaque** — Black-box verification processes with no transparency
- **Unmeasured** — Billions of tons of CO₂ saved by everyday actions go untracked and unrewarded

> *"If a massive corporation plants a forest, they earn carbon credits. But if you cycle to work every day for a year, you get nothing."*

This creates a **broken incentive system** where the people most capable of meaningful daily climate action have no economic motivation to do so.

---

## ✅ Solution

CarbonTrack AI solves this by creating a **decentralized, AI-verified carbon credit ecosystem** that:

1. **Tracks** individual eco-friendly activities with an AI-powered calculation engine
2. **Verifies** data using international emission standards and anomaly detection
3. **Issues** carbon credits to user wallets automatically
4. **Enables** P2P trading between individuals and corporations via a built-in marketplace
5. **Monitors** the network for fraud through an admin command center

```
Individual Action → AI Verification → Carbon Credit Issued → Marketplace → Corporate ESG Offset
```

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND (React + Vite)               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │  Individual  │  │  Corporate   │  │  Admin Command   │   │
│  │  Dashboard   │  │   Portal     │  │     Center       │   │
│  └──────────────┘  └──────────────┘  └──────────────────┘   │
│                   ┌──────────────┐                           │
│                   │  Marketplace │                           │
│                   └──────────────┘                           │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP REST API
┌──────────────────────────▼──────────────────────────────────┐
│                     BACKEND (FastAPI)                         │
│  ┌────────────────┐  ┌────────────────┐  ┌───────────────┐  │
│  │  Auth Routes   │  │  Activity API  │  │ Marketplace   │  │
│  │ /auth/login    │  │ /activities    │  │     API       │  │
│  │ /auth/register │  │    /log        │  │  /buy /sell   │  │
│  └────────────────┘  └────────┬───────┘  └───────────────┘  │
│                               │                              │
│                   ┌───────────▼──────────┐                   │
│                   │  AICarbonEngine      │                   │
│                   │  - Emission Factors  │                   │
│                   │  - Anomaly Detection │                   │
│                   │  - Credit Calc       │                   │
│                   └───────────┬──────────┘                   │
└───────────────────────────────┼──────────────────────────────┘
                                │ SQLAlchemy ORM
┌───────────────────────────────▼──────────────────────────────┐
│                     DATABASE (SQLite)                         │
│    users │ activities │ marketplace │ transactions            │
└──────────────────────────────────────────────────────────────┘
```

---

## 📊 Dataset & Emission Factors

CarbonTrack AI does **not use a traditional ML training dataset**. Instead, the AI engine is built on **internationally recognized emission factor standards** (similar to IPCC and EPA guidelines), making it fully explainable and auditable.

### Emission Factors Used

| Activity Type | Unit | CO₂ Factor | Source Basis |
|---------------|------|-----------|--------------|
| 🚴 Cycling | per km | 0.21 kg CO₂ | vs. average car emission |
| 🚶 Walking | per km | 0.25 kg CO₂ | vs. average car emission |
| 🚌 Public Transport | per km | 0.15 kg CO₂ | vs. private vehicle |
| ⚡ Electricity Saved | per kWh | 0.92 kg CO₂ | India grid emission factor |
| ☀️ Solar Energy | per kWh | 0.50 kg CO₂ | Displaced grid electricity |
| 🌳 Tree Plantation | per tree/year | 22.0 kg CO₂ | Average carbon sequestration |
| ♻️ Waste Recycling | per kg | 0.50 kg CO₂ | Landfill diversion savings |
| 🔋 EV Charging | per kWh | 0.40 kg CO₂ | vs. gasoline equivalent |

### Credit Calculation Formula

```
CO₂ Saved (kg)   =   Activity Value   ×   Emission Factor
Carbon Credits   =   CO₂ Saved (kg)   ÷   1,000
                                     (1 credit = 1 metric ton CO₂)
Market Value     =   Credits   ×   $25.00 / credit
                                 (Range: $15–$40 real-world)
```

### Anomaly Detection Thresholds

| Activity | Max Threshold | Flag Reason |
|----------|--------------|-------------|
| Cycling | > 200 km | Unlikely in a single entry |
| Walking | > 50 km | Exceeds daily human range |
| Tree Plantation | > 1,000 trees | Requires admin verification |
| Waste Recycling | > 500 kg | Unusually large single entry |

Flagged activities are **not auto-approved** — they enter a `pending` queue for admin review.

### Demo Seed Data

The app auto-seeds demo data on startup:

| User | Role | Pre-logged Activities |
|------|------|-----------------------|
| `alex` | Individual | Cycling, Solar, Recycling, Walking, Electricity Saved |
| `ecocorp` | Company | 1 flagged solar entry (5000 kWh surge) |
| `admin` | Admin | Full dashboard access |

---

## 🛠️ Tools & Technologies

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| **Python** | 3.8+ | Core language |
| **FastAPI** | Latest | REST API framework |
| **Uvicorn** | Latest | ASGI web server |
| **SQLAlchemy** | Latest | ORM & database layer |
| **SQLite** | Built-in | Relational database (dev) |
| **Pydantic** | Latest | Request/response validation |
| **Hashlib** | Built-in | SHA-256 password hashing |

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.3.1 | UI component framework |
| **TypeScript** | Latest | Type-safe JavaScript |
| **Vite** | 5.3.4 | Build tool & dev server |
| **CSS3** | — | Glassmorphism UI, 3D transforms, animations |

### AI Engine

| Component | Approach | Why |
|-----------|----------|-----|
| **Carbon Calculation** | Rule-based heuristics | Explainable, auditable, no black-box |
| **Anomaly Detection** | Threshold-based flagging | Simple, transparent, real-time |
| **Market Valuation** | Fixed rate + market range | Mirrors real voluntary carbon market |

### DevOps & Tooling

| Tool | Purpose |
|------|---------|
| **Git** | Version control |
| **npm** | Node package management |
| **pip** | Python package management |
| `.gitignore` | Excludes `node_modules/`, `*.db`, `__pycache__/`, `.env` |

---

## 💡 Key Features & Insights

### 🔐 Role-Based Access Control
Three distinct user roles — `individual`, `company`, `admin` — each with dedicated dashboards and API access patterns.

### 🤖 Explainable AI Engine
Unlike traditional ML models, the `AICarbonEngine` uses transparent, internationally standardized emission factors. Every calculation is **fully auditable** — users can see exactly how their credits were computed.

### 🕵️ Real-Time Fraud Detection
Suspicious entries (e.g., "450 km of cycling in one entry") are automatically flagged, withheld from wallet credit, and routed to the admin review queue — preventing gaming of the system.

### 🛒 P2P Carbon Credit Marketplace
A live buy/sell marketplace where:
- Individuals **list** credits earned from verified activities
- Companies **purchase** credits to offset their corporate emissions
- All transactions are recorded in a relational database with full history

### 🌐 Multi-Language Support
The UI supports **English**, **Hindi (हिन्दी)**, and **Marathi (मराठी)** — making it accessible to a wider Indian audience.

### 🎨 Premium Glassmorphism UI
Custom CSS glassmorphism, 3D floating elements, smooth transitions, and a toast notification system — built entirely from scratch without any UI library.

### 📊 Corporate ESG Portal
Companies get a dedicated dashboard showing:
- Total CO₂ offset purchased
- Total amount spent on credits
- Complete transaction history with seller traceability
- Credits held in wallet

### 🛡️ Admin Command Center
Real-time global metrics:
- Total users, CO₂ saved, credits issued
- Active marketplace listings
- Flagged activity queue with approve/reject controls

---

## 🚀 How to Run the Project

### Prerequisites

Ensure the following are installed on your machine:

| Requirement | Minimum Version | Check Command |
|-------------|----------------|--------------|
| Python | 3.8+ | `python --version` |
| Node.js | 16+ | `node --version` |
| npm | 7+ | `npm --version` |

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/your-username/carbon-credit.git
cd "carbon-credit"
```

---

### Step 2 — Start the Backend (FastAPI)

Open a terminal and run:

```bash
# Navigate to the backend folder
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn main:app --reload
```

> ✅ Backend is live at **http://localhost:8000**
> 📖 Swagger API Docs at **http://localhost:8000/docs**

The database (`carbon_credit.db`) is created and seeded with demo data automatically on first run.

---

### Step 3 — Start the Frontend (React + Vite)

Open a **second terminal** and run:

```bash
# Navigate to the frontend folder
cd frontend

# Install Node.js dependencies (first time only)
npm install

# Start the development server
npm run dev
```

> ✅ Frontend is live at http://localhost:5173/

---

### Step 4 — Log In & Explore

Open **http://localhost:5173** in your browser and use any of these demo accounts:

| Username | Password | Role | Access |
|----------|----------|------|--------|
| `alex` | `password` | Individual | Personal dashboard, activity logging, marketplace |
| `ecocorp` | `password` | Company | Corporate ESG portal, credit purchasing |
| `admin` | `admin` | Admin | Global stats, fraud review, full oversight |

---

### Project Structure

```
Carbon Credit/
├── backend/
│   ├── main.py             ← FastAPI app & all API routes
│   ├── models.py           ← SQLAlchemy database models
│   ├── ai_engine.py        ← Explainable AI carbon calculator
│   └── requirements.txt    ← Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.tsx             ← Root app, auth & navigation
│   │   ├── api.ts              ← Axios/fetch API client
│   │   ├── types.ts            ← TypeScript type definitions
│   │   ├── translations.ts     ← Multi-language strings (EN/HI/MR)
│   │   ├── LanguageContext.tsx ← Language state context
│   │   └── pages/
│   │       ├── Dashboard.tsx           ← Individual user view
│   │       ├── CompanyDashboard.tsx    ← Corporate ESG portal
│   │       ├── AdminDashboard.tsx      ← Admin command center
│   │       └── Marketplace.tsx         ← P2P credit trading
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── .gitignore
├── pitch_script.md
└── README.md
```

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/login` | Authenticate user |
| `GET` | `/dashboard/{username}` | Fetch user dashboard data |
| `POST` | `/activities/log` | Log an eco-friendly activity |
| `GET` | `/marketplace/listings` | Fetch all active credit listings |
| `POST` | `/marketplace/sell` | List credits for sale |
| `POST` | `/marketplace/buy` | Purchase a credit listing |
| `GET` | `/admin/stats` | Platform-wide statistics |
| `GET` | `/admin/flagged` | Fetch flagged activity queue |
| `POST` | `/admin/review` | Approve or reject flagged activity |
| `GET` | `/company/{username}/stats` | Corporate ESG stats & transactions |

---

## 📈 Results & Conclusion

### Demo Performance

| Metric | Value |
|--------|-------|
| API Response Time | < 50ms (local SQLite) |
| Activities Supported | 8 eco-action types |
| Fraud Detection | Real-time, threshold-based |
| Multi-language Support | 3 languages (EN, HI, MR) |
| User Roles | 3 (Individual, Company, Admin) |
| Marketplace Features | Buy, Sell, Transaction history |

### Key Outcomes

- ✅ **Fully functional full-stack application** — not a mockup. Real database transactions, real API calls, real data persistence.
- ✅ **Transparent AI** — Every credit calculation is explained with its exact emission factor and formula. Zero black-box logic.
- ✅ **Fraud-resistant** — Anomaly detection prevents gaming; admin queue ensures human oversight.
- ✅ **Market-aligned pricing** — Carbon credit valuation mirrors real-world voluntary carbon market rates (\$15–\$40/ton).
- ✅ **Scalable architecture** — SQLite for prototyping; easily upgradeable to PostgreSQL for production.

### Conclusion

CarbonTrack AI demonstrates that **grassroots climate action can be monetized, verified, and traded** using simple, explainable AI and modern web technology. By lowering the barrier to entry for the carbon credit market, the platform creates a genuine economic incentive for individuals to adopt sustainable behaviors — aligning personal finance with planetary health.

---

## 🔭 Future Work

### Short-Term (v2.0)

- [ ] **Blockchain Integration** — Move credit issuance and transactions to a smart contract (Ethereum/Polygon) for immutable, trustless verification
- [ ] **GPS Verification** — Integrate GPS data for cycling and walking to auto-validate distance claims
- [ ] **Mobile App** — React Native app for on-the-go activity logging
- [ ] **Email Notifications** — Alert users when their credits are purchased or activities are reviewed

### Medium-Term (v3.0)

- [ ] **IoT Sensor Integration** — Direct data feeds from smart meters, EV chargers, and solar inverters
- [ ] **Carbon Footprint Calculator** — Help users understand their current emissions baseline
- [ ] **Corporate API** — Automated ESG report generation in PDF/CSV format
- [ ] **PostgreSQL Migration** — Replace SQLite with a production-grade database
- [ ] **OAuth 2.0** — Social login (Google, GitHub) and JWT-based authentication

### Long-Term Vision

- [ ] **Government Partnership Portal** — Integration with national carbon registries
- [ ] **ML-based Fraud Detection** — Replace threshold rules with an anomaly detection ML model trained on historical patterns
- [ ] **Carbon Credit NFTs** — Tokenize credits as NFTs for enhanced provenance and secondary market trading
- [ ] **Community Challenges** — Gamified team challenges to collectively reduce neighborhood emissions

---

## 👨‍💻 Author & Contact

<div align="center">

| Field | Details |
|-------|---------|
| 👤 **Name** | Pushpraj Udaysing Girase |
| 🎓 **Institution** | Institude Management Research and Development  |
| 📧 **Email** | pushprajgirase489@gmail.com|
| 💼 **LinkedIn** | https://www.linkedin.com/in/pushpraj-girase/ |
| 🐙 **GitHub** |  |

</div>

---

### Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

<div align="center">

**Built with 💚 for the Planet**

*CarbonTrack AI — Turning Every Eco-Action Into Economic Value*

⭐ Star this repo if you found it useful!

</div>
