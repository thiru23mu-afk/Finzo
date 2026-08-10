# 🏦 FINZO – Wealth Manager & Personal Finance System

A full-stack, production-ready personal wealth management application featuring modern UI/UX design, WebCrypto SHA-256 multi-user authentication, Supabase Auth integration, and a Node.js Express REST API backend.

---

## 📁 Directory Architecture

```
finzo-wealth-manager/
├── frontend/                   # Client-Side Application
│   ├── index.html              # Single Page App Shell (Tailwind, Lucide, Chart.js)
│   ├── css/
│   │   └── style.css           # Modern Dark/Light Theme System (Navy & Teal)
│   ├── images/
│   │   └── logo.svg            # Custom Vector Brand Logo Asset
│   └── js/
│       ├── app.js              # Routing & Application Orchestrator
│       ├── auth.js             # Client WebCrypto SHA-256 Multi-User Controller
│       ├── bills.js            # Bills & Utility Payments View & Actions
│       ├── budget.js           # Category Budget Limits & Progress Bars
│       ├── calculators.js      # SIP, EMI, Loan, CI & Savings Calculators
│       ├── dashboard.js        # Main Analytics Dashboard (Charts & Widgets)
│       ├── investments.js      # Asset Allocation & Portfolio View
│       ├── profile.js          # User Settings, Preferences & Zero-State Reset
│       ├── reports.js          # Analytics Reports & CSV Export
│       ├── savings.js          # Savings Goals & Fund Deposit Controller
│       ├── store.js            # Reactive Central Data Store (Multi-User Isolated)
│       ├── supabase-client.js  # Supabase Auth Client SDK Integration
│       └── transactions.js     # Transaction CRUD & Filtering
│
├── backend/                    # Node.js + Express REST API Server
│   ├── package.json            # Dependencies (@supabase/supabase-js, express, cors, dotenv)
│   ├── server.js               # Express Server Entrypoint
│   ├── .env.example            # Environment Config Template
│   ├── middleware/
│   │   └── auth.js             # Supabase Bearer JWT Verification Middleware
│   └── routes/
│       └── user.js             # User Profile & Financial State API Routes
│
├── db/                         # Database Configurations & Schemas
│   └── schema.sql              # Supabase Postgres SQL Schema & RLS Policies
│
└── README.md                   # Project Setup & Architecture Guide
```

---

## 🚀 Quick Setup Instructions

### 1. Database Setup (Supabase)
1. Open your [Supabase Dashboard](https://database.new).
2. Go to **SQL Editor** and run the contents of [`db/schema.sql`](file:///C:/Users/thiru/.gemini/antigravity/scratch/finzo-wealth-manager/db/schema.sql).
3. Under **Authentication > Providers**:
   - Enable **Google** (Enter Client ID & Secret from Google Cloud Console).
   - Enable **Email** with confirmation enabled for 6-digit OTP code verification.

### 2. Backend Setup (Node.js + Express)
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```env
   PORT=5000
   SUPABASE_URL=https://your-supabase-project.supabase.co
   SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
3. Start the Express server:
   ```bash
   npm start
   ```

### 3. Frontend Running
Simply serve the [`frontend/`](file:///C:/Users/thiru/.gemini/antigravity/scratch/finzo-wealth-manager/frontend/) folder using any static HTTP web server (Live Server, `npx serve frontend`, or open [`frontend/index.html`](file:///C:/Users/thiru/.gemini/antigravity/scratch/finzo-wealth-manager/frontend/index.html) directly in a web browser).
