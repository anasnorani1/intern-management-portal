# Intern Management Portal

A full-stack web application for administrators to manage interns, assign tasks, and track attendance — built as an internship assessment project.

---

## Features

| Category        | Feature                                                    |
| --------------- | ---------------------------------------------------------- |
| **Interns**     | View, add, edit, and delete interns                        |
| **Search**      | Search interns by name (debounced)                         |
| **Filter**      | Filter interns by department                               |
| **Tasks**       | Assign tasks to interns, update status (Kanban-style)      |
| **Task Filter** | Filter tasks by status (pending / in progress / completed) |
| **Attendance**  | Mark present / absent / leave per intern per day           |
| **Attendance**  | View attendance records with date filter                   |
| **Attendance**  | Attendance summary report with % progress bar             |
| **Dashboard**   | Stats: total interns, tasks, completed, pending            |
| **Charts**      | Bar chart (interns by department) + Pie chart (task status) — **Option C** |
| **Validation**  | Frontend field validation + backend validation             |
| **UX**          | Loading spinners, error alerts, empty states               |
| **Responsive**  | Bootstrap 5 responsive layout, mobile-friendly navbar      |

---

## Tech Stack

| Layer        | Technology                                                |
| ------------ | --------------------------------------------------------- |
| **Frontend** | React 18, Vite, Bootstrap 5, Recharts, Axios, React Router v6 |
| **Backend**  | Node.js, Express.js, express-validator                    |
| **Database** | PGlite (embedded PostgreSQL — no install required) / PostgreSQL |

---

## Project Structure

```
intern-management-portal/
├── database/
│   ├── schema.sql          ← Create tables
│   └── seed.sql            ← Sample data
├── backend/
│   ├── config/db.js        ← PostgreSQL pool
│   ├── controllers/        ← Business logic
│   ├── routes/             ← Express routes
│   ├── middleware/
│   │   └── errorHandler.js ← Global error handler
│   ├── server.js           ← Entry point
│   ├── .env.example        ← Environment template
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/     ← Navbar, LoadingSpinner, ErrorAlert
    │   ├── pages/          ← Dashboard, Interns, Tasks, Attendance
    │   ├── services/       ← Axios API calls
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Prerequisites

- **Node.js** v18+ — [nodejs.org](https://nodejs.org)
- **PostgreSQL** — _not required for local development_ (the backend uses PGlite, an embedded PostgreSQL engine)

---

## Database Setup

**No setup needed.** The backend uses **PGlite** (PostgreSQL compiled to WebAssembly), which:
- Runs entirely inside Node.js — no PostgreSQL installation required
- Creates a `backend/pgdata/` directory automatically on first start
- Seeds 6 sample interns, 8 tasks, and attendance records on first run

> The `database/schema.sql` and `database/seed.sql` files are provided for reference and for use with a real PostgreSQL server if you deploy.

---

## Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env and set your DB_PASSWORD and other values

# Start development server (with auto-reload)
npm run dev

# OR start in production mode
npm start
```

The backend runs on **http://localhost:5000**

---

## Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend runs on **http://localhost:3000**

> The Vite dev server proxies all `/api/*` requests to the backend automatically.

---

## API Endpoints

### Interns

| Method   | Endpoint             | Description                         |
| -------- | -------------------- | ----------------------------------- |
| `GET`    | `/api/interns`       | Get all interns (supports `?search=&department=`) |
| `GET`    | `/api/interns/:id`   | Get one intern (includes their tasks) |
| `POST`   | `/api/interns`       | Create a new intern                 |
| `PUT`    | `/api/interns/:id`   | Update an intern                    |
| `DELETE` | `/api/interns/:id`   | Delete an intern (cascades tasks & attendance) |

### Tasks

| Method | Endpoint          | Description                               |
| ------ | ----------------- | ----------------------------------------- |
| `GET`  | `/api/tasks`      | Get all tasks (supports `?intern_id=&status=`) |
| `POST` | `/api/tasks`      | Create a new task                         |
| `PUT`  | `/api/tasks/:id`  | Update task (title, description, status)  |

### Attendance

| Method | Endpoint                     | Description                          |
| ------ | ---------------------------- | ------------------------------------ |
| `GET`  | `/api/attendance`            | Get attendance records (supports `?intern_id=&date=`) |
| `POST` | `/api/attendance`            | Mark/update attendance (upsert)      |
| `GET`  | `/api/attendance/summary`    | Attendance summary per intern        |

### Dashboard

| Method | Endpoint               | Description                                  |
| ------ | ---------------------- | -------------------------------------------- |
| `GET`  | `/api/dashboard/stats` | Stats: totals, dept breakdown, task statuses |

---

## Optional Feature Implemented

**Option C — React Charts**

The dashboard includes two interactive charts powered by [Recharts](https://recharts.org):

- **Bar chart** — Interns by department
- **Donut pie chart** — Tasks by status (Completed / In Progress / Pending)

---

## Validation Rules

**Frontend:**
- Required field checks before form submit
- Email format regex validation
- Min-length checks (name ≥ 2 chars, title ≥ 3 chars)
- Inline error messages per field

**Backend:**
- `express-validator` on all POST/PUT routes
- Duplicate email prevention (409 Conflict)
- Intern existence check before task creation
- Enum checks for `status` fields
- Clean JSON error responses (`{ success: false, message: "..." }`)

---

## Screenshots

> _Add screenshots here after running the application._

| Dashboard | Interns |
|-----------|---------|
| _(screenshot)_ | _(screenshot)_ |

| Tasks | Attendance |
|-------|------------|
| _(screenshot)_ | _(screenshot)_ |

---

## Suggested Git Commit Sequence

```bash
git init
git add database/
git commit -m "feat: add PostgreSQL schema and seed data"

git add backend/
git commit -m "feat: add Express backend with PostgreSQL connection"

git add backend/routes/ backend/controllers/ backend/middleware/
git commit -m "feat: implement REST API for interns, tasks, attendance, dashboard"

git add frontend/package.json frontend/index.html frontend/vite.config.js
git commit -m "feat: initialize React frontend with Vite and Bootstrap 5"

git add frontend/src/components/ frontend/src/services/ frontend/src/App.jsx frontend/src/main.jsx frontend/src/index.css
git commit -m "feat: add shared components, API services, routing, and global styles"

git add frontend/src/pages/Dashboard.jsx
git commit -m "feat: implement dashboard with stats cards and Recharts (Option C)"

git add frontend/src/pages/Interns.jsx frontend/src/pages/InternForm.jsx
git commit -m "feat: implement intern listing with CRUD, search, and department filter"

git add frontend/src/pages/Tasks.jsx frontend/src/pages/TaskForm.jsx
git commit -m "feat: implement task management with Kanban-style status updates"

git add frontend/src/pages/Attendance.jsx
git commit -m "feat: implement attendance marking, records view, and summary report"

git add README.md .gitignore
git commit -m "docs: add comprehensive README with setup instructions"
```

---

## Pre-Submission Checklist

- [ ] `database/schema.sql` runs without errors
- [ ] Backend starts (`npm run dev` in `/backend`)
- [ ] All 7 required API endpoints respond correctly
- [ ] Frontend starts (`npm run dev` in `/frontend`)
- [ ] Dashboard shows stats + charts
- [ ] Can add, edit, delete an intern
- [ ] Search and department filter work
- [ ] Can assign a task and change its status
- [ ] Attendance can be marked and viewed
- [ ] Form validation shows inline errors
- [ ] Duplicate email is rejected with a clear message
- [ ] Loading spinners appear while data loads
- [ ] Responsive layout works on mobile
- [ ] `.env` is NOT committed to Git

---

## Future Improvements

- JWT authentication (Option A)
- Deployment to Render/Railway + Vercel (Option B)
- Export attendance as CSV
- Pagination for large intern/task lists
- Email notifications for task assignments
