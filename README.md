# CSE Grievance System

A departmental complaint-resolution web app built for the **Department of Computer Science & Engineering, RUET** (CSE 3200: Software Development Project II).

Students, teachers, and staff can submit grievances with selectable privacy levels and track their progress, while the Head of Department (HoD) and administrators manage cases, view SLA analytics, and export reports.

---

## Key Features

- **Institutional Auth:** Registration restricted to `@student.ruet.ac.bd`, `@cse.ruet.ac.bd`, and `@ruet.ac.bd` domains, with JWT access/refresh tokens, math CAPTCHA, rate limiting, and e-mail password reset.
- **Privacy Tiers:**
  - *Identified:* Submitter name is visible to staff.
  - *Protected:* Identity is masked for non-staff views.
  - *Confidential:* Submitter identity is hidden even from the HoD unless an audited identity-reveal is triggered.
- **Case Workflow & Messaging:** Structured status transitions (`open` → `acknowledged` → `in-progress` → `resolved` → `closed`), evidence file uploads (up to 10 MB), timeline history, and two-way case messaging.
- **Smart Assistant:** Suggests a category from draft text and checks for likely duplicate cases before submission.
- **Escalation & Reporting:** Manual escalation plus a background job for overdue cases, SLA analytics (first-response hours & average resolution days), CSV exports, and scheduled weekly summary reports.
- **Real-Time Updates:** Live notifications and cache updates via Socket.IO.
- **Audit Trail & Admin Console:** Logs sensitive actions (status changes, escalations, confidential views, identity reveals) and lets admins manage user roles and system settings.

---

## Demo Accounts

Password for all seeded accounts: `password123`

| Role | Email |
|---|---|
| Student | `2203054@student.ruet.ac.bd` |
| Teacher | `xyz@cse.ruet.ac.bd` |
| HoD | `hod@cse.ruet.ac.bd` |
| Admin | `admin@cse.ruet.ac.bd` |

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, TanStack Query, Socket.IO Client, Lucide Icons
- **Backend:** Node.js, Express, Socket.IO, Mongoose, JWT, bcryptjs, Multer, Nodemailer, Zod
- **Database:** MongoDB Atlas (Free Tier)
- **Runtime:** Local Node.js server (Express serves the built React app in production mode)

---

## Running Locally

**Prerequisites:** Node.js 18+ and a MongoDB connection string (local or MongoDB Atlas).

```bash
# 1. Start the backend
cd cse-grievance-server
cp .env.example .env   # add MONGODB_URI, JWT_SECRET, etc.
npm install
npm run seed           # seeds roles and demo accounts
npm run dev            # runs on http://localhost:5000

# 2. Start the frontend (in a new terminal)
cd cse-grievance-client
npm install
npm run dev            # runs on http://localhost:5173
```

### Server Environment Variables (`cse-grievance-server/.env`)

| Variable | Default | Notes |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017/cse_grievance` | MongoDB / Atlas connection string |
| `JWT_SECRET` | — | Secret key for JWT signing |
| `JWT_ACCESS_EXPIRY` | `15m` | Access token expiry |
| `JWT_REFRESH_EXPIRY` | `7d` | Refresh token expiry |
| `PORT` | `5000` | Server port |
| `NODE_ENV` | `development` | Set to `production` to serve `cse-grievance-client/dist` |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |
| `INSTITUTIONAL_DOMAINS` | `ruet.ac.bd` | Allowed e-mail domains |
| `MAX_FILE_SIZE_MB` | `10` | Max upload size per evidence file |
| `UPLOAD_DIR` | `./uploads` | Local upload directory |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | — | Optional SMTP config (prints to console if empty) |
| `CAPTCHA_ENABLED` | `true` | Enable/disable math CAPTCHA |

---

## Project Structure

```text
CSE-Grievance-System/
├── cse-grievance-server/     # Express API, Mongoose models, services, jobs, Socket.IO
├── cse-grievance-client/     # React + Vite + Tailwind frontend
├── screenshots/              # UI screenshots for documentation
├── Dockerfile                # Single-image production build
├── render.yaml               # Render deployment config
├── BUILD-LOG.md              # Phase-by-phase development notes
├── PROJECT-REPORT.md         # Markdown project summary
├── main.tex                  # LaTeX project report (RUET CSE 3200)
└── LICENSE                   # MIT License
```

---

## Authors & License

Developed by **Tanzirul Islam** (`2203054`) and **Md. Abdullah Ash Shafi** (`2203060`) — Dept. of CSE, RUET.  
Licensed under the [MIT License](LICENSE).
