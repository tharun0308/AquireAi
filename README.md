# 🤖 AcquireAI – Autonomous Customer Acquisition Agent

> **SBI Hackathon 2024 · Agentic AI & Emerging Tech · Problem Statement: Customer Acquisition**

AcquireAI is a production-ready, AI-powered SaaS platform that deploys autonomous agents to **find, score, engage, and convert customers** — completely on autopilot.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI Lead Scoring** | 40+ intent signals analysed per lead, instant 0–100 score |
| 🤖 **Autonomous AI Agent** | Chat-based AI for pipeline insights, email generation, pitch creation |
| 📧 **Email Generator** | Personalised, context-aware emails for every sales stage |
| 🎯 **Sales Pitch Builder** | Full pitch with objection handlers, tailored to industry |
| 👤 **Customer Persona AI** | Build detailed buyer personas automatically |
| 📊 **Predictive Analytics** | Conversion funnel, revenue forecast, ROI dashboard |
| 🔗 **CRM Integration** | HubSpot, Salesforce, Zoho + Webhook support |
| 📂 **CSV Import** | Bulk lead import with auto-scoring |
| 🔔 **Smart Notifications** | Real-time alerts for hot leads and follow-up triggers |
| 🛡️ **Admin Panel** | User management, role permissions, audit logs |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     AcquireAI Platform                       │
├─────────────────────┬───────────────────────────────────────┤
│   Frontend          │   Backend                             │
│   Next.js 14        │   FastAPI (Python)                    │
│   TypeScript        │   SQLAlchemy + PostgreSQL             │
│   Tailwind CSS      │   JWT Authentication                  │
│   Framer Motion     │   LangChain + OpenAI GPT              │
│   Recharts          │   FAISS Vector DB                     │
│   Zustand           │   Background Task Queue               │
├─────────────────────┴───────────────────────────────────────┤
│                   Infrastructure                            │
│   Docker + Docker Compose · AWS-ready · PostgreSQL          │
└─────────────────────────────────────────────────────────────┘
```

### AI Workflow

```
Customer Data Input
       ↓
Lead Analysis Engine (40+ signals)
       ↓
ML Scoring (scikit-learn)
       ↓
LLM + RAG (GPT / LangChain)
       ↓
Agentic AI Decision Layer
       ↓
Personalised Communication
       ↓
CRM Auto-Update
       ↓
Business Dashboard
```

---

## 🚀 Quick Start (Docker)

**Prerequisites:** Docker Desktop installed.

```bash
# 1. Clone the repository
git clone https://github.com/your-org/acquireai.git
cd acquireai

# 2. Copy environment file
cp .env.example .env

# 3. (Optional) Add your OpenAI key in .env for real AI
# OPENAI_API_KEY=sk-...
# Leave blank for intelligent mock AI

# 4. Start everything
docker compose up --build

# App:     http://localhost:3000
# API:     http://localhost:8000
# API Docs: http://localhost:8000/api/docs
```

---

## 🛠️ Local Development (No Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up PostgreSQL (or use SQLite by modifying DATABASE_URL)
# Create database: acquireai_db

# Set environment variables
cp ../.env.example .env
# Edit .env with your DATABASE_URL

# Run server
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set environment variable
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Run dev server
npm run dev
# → http://localhost:3000
```

---

## 📁 Project Structure

```
acquireai/
├── docker-compose.yml          # Full stack orchestration
├── .env.example                # Environment template
├── README.md
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── init.sql
│   └── app/
│       ├── main.py             # FastAPI entry point
│       ├── core/
│       │   ├── config.py       # Settings (pydantic-settings)
│       │   ├── database.py     # Async SQLAlchemy
│       │   └── security.py     # JWT + bcrypt
│       ├── models/
│       │   ├── user.py         # User model
│       │   ├── lead.py         # Lead model (AI fields included)
│       │   └── conversation.py # Chat & notification models
│       ├── schemas/
│       │   ├── user.py         # Auth schemas
│       │   ├── lead.py         # Lead schemas
│       │   └── ai.py           # AI request/response schemas
│       ├── api/
│       │   ├── deps.py         # Auth dependencies
│       │   └── routes/
│       │       ├── auth.py     # /api/auth/*
│       │       ├── leads.py    # /api/leads/*
│       │       ├── ai.py       # /api/ai/*
│       │       ├── analytics.py# /api/analytics/*
│       │       ├── crm.py      # /api/crm/*
│       │       └── admin_notif.py # /api/admin/* + /api/notifications/*
│       └── services/
│           └── ai_service.py   # AI logic (real + mock)
│
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.ts
    └── src/
        ├── app/
        │   ├── layout.tsx      # Root layout
        │   ├── globals.css     # Global styles
        │   ├── page.tsx        # 🌟 Landing page
        │   ├── (auth)/
        │   │   ├── login/
        │   │   ├── register/
        │   │   └── forgot-password/
        │   └── (dashboard)/
        │       ├── layout.tsx  # Sidebar + top bar
        │       ├── dashboard/  # 📊 Main dashboard
        │       ├── leads/      # 👥 Lead management
        │       ├── ai-agent/   # 🤖 AI chat + tools
        │       ├── analytics/  # 📈 Analytics
        │       ├── crm/        # 🔗 CRM integrations
        │       ├── settings/   # ⚙️ Settings
        │       ├── admin/      # 🛡️ Admin panel
        │       └── notifications/
        ├── lib/
        │   ├── api.ts          # Axios client + all API calls
        │   └── utils.ts        # Helpers, formatters
        ├── store/
        │   └── auth.ts         # Zustand auth state
        └── types/
            └── index.ts        # TypeScript interfaces
```

---

## 🔌 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, get JWT token |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/leads` | List leads (paginated + filtered) |
| POST | `/api/leads` | Create lead |
| PUT | `/api/leads/{id}` | Update lead |
| DELETE | `/api/leads/{id}` | Delete lead |
| POST | `/api/leads/{id}/score` | AI score a lead |
| POST | `/api/leads/upload-csv` | Bulk CSV import |
| POST | `/api/ai/chat` | Chat with AI agent |
| POST | `/api/ai/generate-email` | Generate personalised email |
| POST | `/api/ai/generate-pitch` | Generate sales pitch |
| POST | `/api/ai/generate-persona` | Build customer persona |
| GET | `/api/ai/insights` | Pipeline AI insights |
| GET | `/api/analytics/dashboard` | Dashboard metrics |
| GET | `/api/analytics/leads-over-time` | Time-series data |
| GET | `/api/analytics/by-source` | Leads by source |
| GET | `/api/analytics/conversion-funnel` | Funnel data |
| GET | `/api/analytics/revenue` | Revenue chart data |
| GET | `/api/crm/integrations` | List CRM connections |
| POST | `/api/crm/hubspot/sync` | Sync HubSpot |
| GET | `/api/admin/users` | List all users (admin) |
| PUT | `/api/admin/users/{id}/role` | Change user role |
| GET | `/api/notifications` | User notifications |

Full interactive docs: `http://localhost:8000/api/docs`

---

## 🌍 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SECRET_KEY` | ✅ | JWT signing key (change in production!) |
| `DATABASE_URL` | ✅ | PostgreSQL async URL |
| `OPENAI_API_KEY` | ⬜ | Leave blank for mock AI |
| `SMTP_HOST` | ⬜ | Email notifications |
| `FRONTEND_URL` | ✅ | For CORS |

---

## 🤖 AI Architecture

### With OpenAI API Key
- GPT-4 for chat agent
- GPT-3.5-Turbo for email generation
- Structured JSON responses via function calling
- LangChain memory for conversation context

### Without API Key (Intelligent Mock)
- Deterministic scoring using 40+ rule-based signals
- Context-aware responses based on message analysis
- Realistic email templates for all sales stages
- Complete pitch generation with objection handlers
- All features fully functional for demo

---

## 🔐 Authentication Flow

```
User registers/logs in
       ↓
Server validates credentials
       ↓
JWT token issued (24h expiry)
       ↓
Token stored in localStorage
       ↓
Axios interceptor attaches Bearer token to every request
       ↓
Backend validates JWT on protected routes
       ↓
Role-based access (admin/manager/sales/viewer)
```

---

## 🚢 Production Deployment

### AWS EC2
```bash
# Install Docker on EC2
sudo apt update && sudo apt install -y docker.io docker-compose-v2

# Clone and configure
git clone https://github.com/your-org/acquireai.git
cd acquireai
cp .env.example .env
# Edit .env with production values

# Run
docker compose up -d --build
```

### Environment Checklist for Production
- [ ] Change `SECRET_KEY` to a random 64-char string
- [ ] Set strong `DATABASE_URL` password
- [ ] Add real `OPENAI_API_KEY`
- [ ] Configure `SMTP_*` for emails
- [ ] Set `FRONTEND_URL` to your domain
- [ ] Enable HTTPS (nginx/Caddy in front)
- [ ] Set `DEBUG=false`

---

## 🏆 Hackathon Highlights

- **Zero-to-demo in < 5 minutes** with Docker
- **Intelligent mock AI** — fully functional without any API keys
- **Production-grade code** — proper error handling, types, validation
- **Beautiful UI** — Apple-level design with Framer Motion animations
- **Real business value** — addresses genuine market gap in customer acquisition automation
- **Scalable architecture** — async FastAPI, connection pooling, background tasks

---

## 📄 License

MIT — Built for SBI Hackathon 2024 · Team AcquireAI
