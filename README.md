# Paul Mwendwa — Portfolio Full Stack

**Live site:** `mwendwapaul.github.io/[repo-name]`
**GitHub:** github.com/mwendwapaul

---

## Project Structure

```
portfolio/
├── frontend/
│   └── index.html          # Complete portfolio (self-contained, no build step)
├── backend/
│   ├── server.js           # Node.js / Express REST API
│   ├── package.json
│   └── .env.example
├── database/
│   └── schema.sql          # MySQL schema + seed data
├── chatbot/
│   ├── chatbot.py          # Python / Flask chatbot API
│   └── requirements.txt
└── README.md
```

---

## Tech Stack

| Layer       | Technology                              |
|-------------|------------------------------------------|
| Frontend    | HTML5 · CSS3 · Vanilla JavaScript        |
| Backend API | Node.js 18+ · Express 4 · CORS · dotenv |
| Database    | MySQL 8 (mysql2 driver)                  |
| Chatbot API | Python 3 · Flask · NLP (regex intent)   |
| Network     | Cisco Packet Tracer · OSPF · VLANs      |
| Hosting     | GitHub Pages (frontend) · Any VPS (API) |
| Version Ctl | Git · GitHub                             |

---

## Quick Start

### 1. Frontend (GitHub Pages)
```bash
# Upload frontend/index.html to your repo as index.html
# Enable GitHub Pages: Settings > Pages > Branch: main
# Live at: mwendwapaul.github.io/REPO-NAME
```

### 2. Database
```bash
mysql -u root -p < database/schema.sql
```

### 3. Node.js Backend
```bash
cd backend
cp .env.example .env       # fill in your DB password
npm install
npm run dev                # development (nodemon)
npm start                  # production
# API runs on http://localhost:3001
```

### 4. Python Chatbot API
```bash
cd chatbot
pip install -r requirements.txt
python chatbot.py
# Chatbot runs on http://localhost:5000
```

---

## API Reference

### Students (Node.js backend)
| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| GET    | /api/students         | List all students  |
| GET    | /api/students/:id     | Get one student    |
| POST   | /api/students         | Create student     |
| PUT    | /api/students/:id     | Update student     |
| DELETE | /api/students/:id     | Delete student     |

### Chatbot (Python backend)
| Method | Endpoint                        | Description          |
|--------|---------------------------------|----------------------|
| POST   | /api/chat                       | Send message         |
| GET    | /api/chat/history/:session_id   | Get chat history     |

### Contact
| Method | Endpoint       | Description         |
|--------|----------------|---------------------|
| POST   | /api/contact   | Submit contact form |
| GET    | /api/contact   | View messages (admin)|

### GitHub (live)
```
GET https://api.github.com/users/mwendwapaul
GET https://api.github.com/users/mwendwapaul/repos?sort=updated&per_page=6
```

---

## Projects Inside

### 1. AI Chatbot
- **Frontend:** Keyword NLP classification, typing animation, quick-reply suggestions
- **Backend:** Flask REST API, regex intent matching, session memory, MySQL logging
- **Intents:** greet, projects, skills, network, database, ai, github, hire, contact

### 2. Student Management System
- **Frontend:** Live CRUD table — add, edit inline, cycle status, delete
- **Backend:** Express REST API with full CRUD and filtering (?status=Active&search=Alice)
- **Database:** MySQL with students, courses, enrollments tables

### 3. Network Infrastructure
- **Interactive SVG topology** — click any device to inspect IP/role/protocol
- **Simulate Ping** — animated packet flow across all 7 hops with RTT display
- **Devices:** Internet → ASA Firewall → Router A/B (OSPF) → SW-1..4 → Hosts

### 4. GitHub Portfolio
- **Live GitHub API** — fetches real public_repos, followers, following
- **Repo list** — latest 6 repos with star counts and languages
- **Graceful fallback** — shows message if API rate-limited

---

## Author
**Paul Mwendwa** — Software Engineer & Network Designer
- GitHub: github.com/mwendwapaul
