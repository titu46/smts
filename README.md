# 🛡️ SMTS - Stolen Mobile Tracking System (Full Stack Web Application)

**SMTS (Stolen Mobile Tracking System)** is a full-stack, cybersecurity-focused surveillance and anti-theft web application built for law enforcement agencies (Police / CPLC / AVLC) and licensed mobile retailers in Pakistan.

Modeled after official hotel-guest registration compliance systems, SMTS mandates that every time a registered mobile phone retailer **buys, sells, takes in for repair, or receives new stock**, they register the mobile's **15-digit hardware IMEI**, along with the citizen's **CNIC, Full Name, and Mobile Number**.

When a shop enters an IMEI matching an active Police FIR stolen report, the system **silently alerts the police command center in real time via WebSockets** (audio siren, live toast dispatch, and dashboard notification) without tipping off the shopkeeper or citizen. The shopkeeper always sees a neutral success confirmation (*"Entry saved successfully"*).

---

## 🚀 Live Demo Scenario (Walkthrough)

To experience the real-time detection flow:

1. **Open Police Command Window:**
   - Navigate to `http://localhost:5173/police/login`
   - Sign in as **Officer 1**: Username: `officer1` | Password: `Police@12345`
   - Go to **Live Alerts** (`/police/alerts`) and keep this window open. Ensure audio is unmuted.

2. **Open Shopkeeper Window (Incognito / Second Window):**
   - Navigate to `http://localhost:5173/shop/login`
   - Sign in as **Shop 001 (Saddar Star Mobiles)**: Username: `shop001` | Password: `Shop@12345`
   - Click **"New Mobile Registration"** (`/shop/entries/new`)

3. **Input the Pre-Staged Stolen IMEI:**
   - **Primary IMEI 1:** `863452041234567` *(Valid 15-digit Luhn checksum, registered under active Police FIR `FIR-2026-KHI-9999` for an Apple iPhone 15 Pro Max)*
   - **Brand:** `Apple` | **Model:** `iPhone 15 Pro Max`
   - **Type:** `Buy from Citizen`
   - **Citizen Name:** `Kamran Farooq`
   - **Citizen CNIC:** `42101-5566778-1`
   - **Citizen Phone:** `0300-5566778`
   - Click **"Save Mobile Registration"**

4. **Observe Zero Tip-Off at Shop:**
   - The shop screen displays **ONLY**: *"Entry saved successfully."* along with a standard registration receipt slip (ID reference). The shopkeeper and customer never know an alert was triggered.

5. **Observe Instant Police Dispatch Alert:**
   - The Police window **instantly** sounds a synthesized two-tone alert chime.
   - A high-visibility toast pops up: *"HIGH ALERT: STOLEN MOBILE MATCH DETECTED at Saddar Star Mobiles (Karachi)"*.
   - The alert counter in the navbar increments, and the new incident is placed at the top of the table.

6. **Investigate & Recover:**
   - Click **"Review Hit"** in the Police portal to open the **Alert Detail Drawer**.
   - Review phone specs, shop address, and click **"View Decrypted CNIC"** (decrypts citizen CNIC with an immutable security audit entry).
   - Click **"Mark Phone Recovered"**: Alert status updates to `RECOVERED` and the active Police FIR `FIR-2026-KHI-9999` is automatically marked as `RECOVERED` with the current recovery timestamp.

---

## 🔑 Demo Credentials

All seeded accounts use password cost factor 12 (bcrypt):

### 👮 Police Portal (`/police/login`)
| Role | Username | Password | Full Name & Designation |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin` | `Admin@12345` | DIG Police Operations (Central AVLC) |
| **Police Officer** | `officer1` | `Police@12345` | Inspector Tariq Malik (AVLC / CPLC) |
| **Police Officer** | `officer2` | `Police@12345` | Sub-Inspector Asif Chaudhry |

### 🏬 Retailer & Shop Portal (`/shop/login`)
| Role | Username | Password | Shop Location | City |
| :--- | :--- | :--- | :--- | :--- |
| **Shop Owner** | `shop001` | `Shop@12345` | Saddar Star Mobiles | Karachi |
| **Shop Owner** | `shop002` | `Shop@12345` | Al-Madina Communication | Karachi |
| **Shop Owner** | `shop003` | `Shop@12345` | Clifton Cell Center | Karachi |
| **Shop Owner** | `shop004` | `Shop@12345` | Hafeez Centre Gadgets | Lahore |
| **Shop Owner** | `shop005` | `Shop@12345` | Hall Road Mobile Zone | Lahore |
| **Shop Owner** | `shop006` | `Shop@12345` | DHA Lahore Telecom | Lahore |
| **Shop Owner** | `shop007` | `Shop@12345` | Capital Cellular Hub | Islamabad |
| **Shop Owner** | `shop008` | `Shop@12345` | F-7 Smart Devices | Islamabad |
| **Shop Owner** | `shop009` | `Shop@12345` | Sindh Mobile Junction | Hyderabad |
| **Shop Owner** | `shop010` | `Shop@12345` | Latifabad Tech Care | Hyderabad |
| **Shop Owner** | `shop011` | `Shop@12345` | Sukkur Sarafa Mobiles | Sukkur |
| **Shop Owner** | `shop012` | `Shop@12345` | Indus Telecom Jamshoro | Jamshoro |
| **Shop Owner** | `shop013` | `Shop@12345` | Pindi Saddar Mobile Point | Rawalpindi |
| **Shop Owner (Suspended)** | `shop014` | `Shop@12345` | Commercial Market Tech | Rawalpindi |
| **Shop Owner (Blocked)** | `shop015` | `Shop@12345` | Lyallpur Mobile Gallery | Faisalabad |
| **Shop Staff** | `emp_shop001_1` | `Shop@12345` | Staff Assistant (Saddar Star) | Karachi |

---

## 🛠️ Tech Stack

- **Frontend:**
  - React 18 + Vite
  - Tailwind CSS (with Dark / Light theme support + Urdu RTL language toggle)
  - Lucide React (Icons)
  - Recharts (30-day activity AreaChart + City distribution BarChart)
  - React Hot Toast (Live alert popups)
  - Socket.io Client (Real-time duplex communication)
  - Web Audio API (Hardware-independent synthesized alert siren chime)
- **Backend:**
  - Node.js + Express (ES Modules)
  - Socket.io (Attached to HTTP server with dedicated `police-room`)
  - Prisma ORM (SQLite default for 0-setup execution; schema ready for PostgreSQL)
  - JWT Authentication in `httpOnly`, `sameSite: 'lax'` cookies
  - Bcrypt (Cost factor 12)
- **Security & Privacy:**
  - AES-256-GCM encryption at rest for citizen & owner CNICs
  - HMAC-SHA256 with server pepper for non-decryptive CNIC indexing and search
  - Express Rate Limiter (Brute-force protection on auth endpoints)
  - Account lockout after 5 consecutive failed attempts (15-minute lockout)
  - Helmet security headers & CORS origin restrictions
  - Comprehensive Audit Trail logging every action, IP address, and CNIC decryption

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher recommended)
- npm (v9 or higher)

### 1. Clone & Install Dependencies
Run from the root directory:
```bash
# Install root, backend, and frontend dependencies
npm run install:all
```
*(Or manually: `npm install` in `/`, `/server`, and `/client`)*

### 2. Configure Environment Variables
Copy `.env.example` in `/server` to `.env`:
```bash
cp server/.env.example server/.env
```
Default configuration values:
- `PORT=5000`
- `DATABASE_URL="file:./dev.db"`
- `JWT_SECRET=smts_super_secure_jwt_secret_token_key_for_authentication_2026`
- `AES_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef` (32 bytes hex)
- `HASH_PEPPER=smts_cnic_search_pepper_police_dept_secure_hash_seed_2026`
- `CLIENT_URL=http://localhost:5173`

### 3. Initialize Database & Seed
```bash
# Push Prisma schema to SQLite dev.db
npm run prisma:push

# Seed database with police accounts, 15 shops, 150 devices, 300 transactions & 12 FIRs
npm run seed
```

### 4. Run Both Server and Client
```bash
# Starts Node/Express API on :5000 and Vite Client on :5173 concurrently
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 🧪 Running Automated End-to-End Verification

SMTS includes an automated integration test script that validates the full 10-step lifecycle:
```bash
node server/test/verify-flow.js
```
The test verifies:
1. Health check endpoint online
2. Portal separation security (shop users rejected from police portal with 401)
3. Police officer authentication
4. Shop owner authentication
5. Filing of a new stolen report with valid Luhn IMEI
6. Rejection of invalid IMEIs failing Luhn algorithm
7. Silent stolen matching returning identical neutral response (`"Entry saved successfully."`)
8. Generation of HIGH severity alert on police dashboard
9. AES-256-GCM CNIC decryption with mandatory audit log recording
10. Alert update to `RECOVERED` with automatic synchronization to the related Stolen FIR

---

## 🔄 Switching from SQLite to PostgreSQL

The Prisma schema is written with standard PostgreSQL-compatible column types (`String`, `Int`, `Boolean`, `DateTime`). To transition from SQLite to PostgreSQL:

1. Open `server/prisma/schema.prisma`
2. Change the datasource provider:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Update `DATABASE_URL` in `server/.env`:
   ```env
   DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/smts_db?schema=public"
   ```
4. Push and seed the PostgreSQL database:
   ```bash
   npm run prisma:push
   npm run seed
   ```

---

## 🔒 Cybersecurity Architecture Highlights

1. **AES-256-GCM Sensitive Data Encryption:**
   National Identity Cards (CNIC) are stored encrypted at rest using Galois/Counter Mode (GCM). The 12-byte IV and 16-byte authentication tag are concatenated with the ciphertext (`iv:authTag:ciphertext`).
2. **Deterministic Salted Search Pepper:**
   To enable instant search by CNIC without decrypting entire database tables, a deterministic hash `HMAC-SHA256(pepper, cleanCnic)` is indexed in the `personCnicHash` column.
3. **Hardware Luhn Checksum Algorithm:**
   Both the frontend (real-time badge as user types) and backend enforce the Luhn checksum on 15-digit IMEIs, preventing typos or invalid equipment entries.
4. **Silent Alerting & Timing Equalization:**
   The shop API route enforces identical JSON responses and uniform response latency buffers (~120ms) regardless of stolen report matches to prevent side-channel timing analysis.
5. **Role-Based Isolation Middleware:**
   Police and Shop portals use distinct endpoints (`/api/auth/police/login` and `/api/auth/shop/login`). Shop users are strictly isolated to their own `shopId` tenant.
6. **Account Lockout & Inactivity Timeout:**
   Accounts lock for 15 minutes after 5 consecutive failed attempts. Inactive browser sessions automatically terminate after 30 minutes.

---

## 📁 Repository Directory Structure

```
smts/
├── client/                     # Frontend (React + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/         # Police and Shop layouts, sidebars, modals
│   │   ├── context/            # Auth, Theme, and English/Urdu Language contexts
│   │   ├── pages/              # Landing, Police portal, Shop portal pages
│   │   ├── services/           # Axios instance & Socket.IO client
│   │   ├── utils/              # Client-side Luhn validator & Web Audio chime
│   │   ├── App.jsx             # Router and Protected route guards
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                     # Backend (Node.js + Express + Prisma)
│   ├── prisma/
│   │   ├── schema.prisma       # Prisma ORM Schema (SQLite / PostgreSQL)
│   │   └── seed.js             # Seed script (Police, 15 shops, 150 devices, 300 tx)
│   ├── src/
│   │   ├── config/             # Environment configuration
│   │   ├── controllers/        # Auth, Shop, Police controllers
│   │   ├── lib/                # Prisma client singleton
│   │   ├── middlewares/        # JWT auth, Rate limiter, Error handler
│   │   ├── routes/             # Auth, Shop, Police API routers
│   │   ├── socket/             # Socket.IO dispatch hub
│   │   ├── utils/              # AES-256-GCM, Luhn generator, Audit logger
│   │   └── server.js           # Main Express server entry
│   ├── test/                   # End-to-end automated verification script
│   ├── .env.example
│   └── package.json
├── docs/                       # Architecture Documentation
│   ├── ERD.md                  # Entity Relationship Diagram (Mermaid)
│   └── FLOW.md                 # System Flow & Silent Alert Diagram (Mermaid)
├── .env.example                # Root environment sample
├── package.json                # Root concurrently workspace script
└── README.md
```

---

## 📜 Legal & Compliance Disclaimer

> **Demo Prototype:** All data, citizen names, CNICs, phone numbers, and FIR records generated within this application are synthetic and purely fictional for academic, prototype, and evaluation demonstrations.
