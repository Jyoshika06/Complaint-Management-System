# Online Complaint Registration and Management System

A full-stack MERN (MongoDB, Express, React, Node.js) application for submitting,
tracking, and resolving complaints, with role-based dashboards for **Users**,
**Agents**, and **Admins**.

---

## ✨ Features

- JWT authentication with bcrypt password hashing
- Role-based access control: `USER`, `AGENT`, `ADMIN`
- Complaint submission, tracking, editing (while pending), and deletion
- Admin complaint assignment to agents, with live workload-aware suggestions
- Status workflow: `PENDING → ASSIGNED → IN_PROGRESS → RESOLVED/REJECTED/CLOSED`
- Full status history log per complaint
- In-app chat between user and assigned agent (auto-refreshing every 4s — no
  websocket server required, but feels real-time)
- Feedback & star ratings after resolution
- Admin analytics dashboard: status/category/priority breakdowns, daily trend
  chart, agent performance leaderboard, average resolution time
- Email notifications (registration, assignment, status changes) via Nodemailer
  — gracefully no-ops if email isn't configured, so the app still works without it
- Centralized error handling, input validation (`express-validator`), MongoDB
  indexing on frequently-queried fields, Helmet + CORS hardening

> **Note on the "Agents" collection in the spec:** rather than a separate
> `Agents` collection synced with `Users`, agents are modeled as `User` documents
> with `role: 'AGENT'`. The "mapping of agents to complaint IDs" lives directly
> on `Complaint.agent` (and is queried in reverse for agent dashboards/stats).
> This is the standard, less error-prone MERN pattern and fulfills the same
> requirement without duplicating user data across two collections.

---

## 📁 Project Structure

```
complaint-system/
├── backend/
│   ├── config/         # DB connection
│   ├── controllers/    # Route handlers (business logic)
│   ├── middleware/     # auth, role-check, error handler, validation
│   ├── models/         # Mongoose schemas: User, Complaint, Feedback, Message
│   ├── routes/         # Express routers
│   ├── utils/          # JWT, email, async wrapper, admin seeding
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── public/
    └── src/
        ├── api/         # Axios instance + grouped API call modules
        ├── components/  # Navbar, PrivateRoute, ChatBox, Badges, Loader
        ├── context/     # AuthContext, ComplaintContext
        ├── pages/
        │   ├── auth/    # Login, Register
        │   ├── user/    # UserDashboard
        │   ├── agent/   # AgentDashboard
        │   └── admin/   # AdminDashboard, AdminComplaints, AdminUsers
        ├── App.js
        └── index.js
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+ and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a MongoDB Atlas
  connection string

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set at minimum:
- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — any long random string

Email (`EMAIL_USER` / `EMAIL_PASS`) is **optional**. If left blank, the app
logs "email skipped" instead of sending and continues working normally.

Start the server:
```bash
npm run dev      # with nodemon (auto-restart)
# or
npm start
```

On first run, the server automatically creates a default admin account using
`ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` (defaults: `admin@complaints.com`
/ `Admin@123`) — **change this password after first login in production.**

The API runs on `http://localhost:5000` by default.

### 2. Frontend

In a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm start
```

The app runs on `http://localhost:3000` and talks to the API at the URL set
in `frontend/.env` (`REACT_APP_API_URL`).

### 3. Try it out

1. Register a normal user account at `/register`.
2. Log in as admin (`admin@complaints.com` / `Admin@123` unless you changed it)
   and go to **Users → + Add Agent / Admin** to create an agent account.
3. As the user, submit a complaint from the dashboard.
4. As admin, go to **Complaints**, assign the complaint to the agent you created.
5. As the agent, open the complaint, chat with the user, and update its status.
6. As the user, once status is `RESOLVED`, leave a star rating + feedback.
7. As admin, check the **Dashboard** for analytics and agent performance.

---

## 🔐 Roles & Permissions Summary

| Action                          | User | Agent | Admin |
|----------------------------------|:----:|:-----:|:-----:|
| Register / login                | ✅   | —     | —     |
| Submit complaint                | ✅   | ❌    | ❌    |
| Edit own complaint (if PENDING) | ✅   | ❌    | ❌    |
| View own complaints             | ✅   | —     | —     |
| View assigned complaints        | —    | ✅    | —     |
| View all complaints             | ❌   | ❌    | ✅    |
| Assign agent to complaint       | ❌   | ❌    | ✅    |
| Update complaint status         | ❌   | ✅ (own) | ✅ |
| Chat on a complaint              | ✅ (own) | ✅ (assigned) | ✅ |
| Leave feedback after resolution  | ✅   | ❌    | ❌    |
| Manage users / create agents    | ❌   | ❌    | ✅    |
| View analytics dashboard        | ❌   | ❌    | ✅    |

---

## 🧪 Testing with Postman

Import the base URL `http://localhost:5000/api` and try:
- `POST /auth/register` → `{ name, email, password }`
- `POST /auth/login` → returns a `token`; add it as `Authorization: Bearer <token>`
  on all subsequent requests
- `POST /complaints` (as USER)
- `GET /complaints` (role-scoped automatically)
- `PUT /complaints/:id/assign` (as ADMIN) → `{ agentId }`
- `PUT /complaints/:id/status` (as AGENT/ADMIN) → `{ status, note }`
- `POST /complaints/:id/messages` → `{ text }`
- `POST /feedback` (as USER, after RESOLVED) → `{ complaintId, rating, comment }`
- `GET /analytics/overview` (as ADMIN)

---

## 🛠️ Tech Stack

**Backend:** Express, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv,
nodemailer, express-validator, helmet, morgan

**Frontend:** React, React Router DOM, Axios, Bootstrap 5 / react-bootstrap,
react-toastify, Recharts (analytics charts)

---

## 📌 Notes / Possible Extensions

- File attachments on complaints are stored as `{ url, filename }` pairs in the
  schema; an actual upload endpoint (e.g. with `multer` to local disk or S3)
  can be added in `complaintController.js` if your coursework requires
  real file uploads rather than URL references.
- Chat uses polling (4-second interval) rather than Socket.io, per your
  requirement — it's simpler to set up and deploy, and is visually
  indistinguishable from real-time for this use case. Swapping in Socket.io
  later only touches `ChatBox.js` and `messageController.js`.
