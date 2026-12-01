# Kokuyo Kanban Board — Explained From Scratch

This document explains the whole project, starting with the basics: what it is, how the pieces fit together, and what every file does. It also lists the bugs and weak spots found while reading the code.

---

## 1. What is this project?

It's a **Kanban board**, a task-tracking app like a simple Trello or Jira (the frontend package is even named `jira`). The UI calls it **"KOKUYO"**.

A Kanban board shows tasks as **cards** sorted into **columns**, where each column is a stage of work:

```
┌──────────┐ ┌─────────────┐ ┌───────────┐ ┌───────────┐
│  TO DO   │ │ IN PROGRESS │ │ IN REVIEW │ │ COMPLETED │
│ [card]   │ │ [card]      │ │           │ │ [card]    │
│ [card]   │ │             │ │           │ │           │
│ + Create │ │             │ │           │ │           │
└──────────┘ └─────────────┘ └───────────┘ └───────────┘
```

You **drag a card** from one column to another to change its status.

### What a user can do
| Feature | Who can do it |
|---|---|
| Sign up / log in | Anyone |
| See tasks on the board | Admin sees **all** tasks; client sees only tasks **assigned to them** |
| Create a task and assign it to someone | **Admin only** (the "+ Create" button in TO DO) |
| Drag a task to another column | Anyone logged in |
| Delete a task (hover a card → ✕) | Anyone logged in |
| Log out | Anyone logged in |

---

## 2. The big picture (architecture)

The project has two separate apps in one repo:

```
Kanban Board/
├── frontend/   ← React app that runs in the browser (what you see)
└── backend/    ← Node.js/Express server (stores and serves the data)
```

They talk over **HTTP using JSON**:

```
 Browser (React, frontend/)                 Server (Express, backend/)
 ─────────────────────────                  ──────────────────────────
  LoginPage ── POST /api/auth/login ───────▶ auth.controller ─┐
  Main      ── GET  /api/tasks ────────────▶ task.controller ─┤
  Main      ── GET  /api/users ────────────▶ users.controller ┤──▶ data/db.json
  Popup     ── POST /api/tasks ────────────▶ task.controller ─┤    (the "database")
  Drag/drop ── PATCH /api/tasks/:id ───────▶ task.controller ─┤
  ✕ button  ── DELETE /api/tasks/:id ──────▶ task.controller ─┘
```

**There is no real database.** All users and tasks live in one JSON file, `backend/data/db.json`. Each request reads the whole file, changes it in memory, and writes the whole file back.

### Deployment
- Frontend is deployed on **Vercel** at `https://kunban-board-five.vercel.app` (this is the origin allowed in the backend's CORS config).
- The frontend finds the backend through the env variable **`VITE_API_URL`**.

---

## 3. Tech stack

### Frontend (`frontend/`)
| Tool | What it's for |
|---|---|
| **React 19** | Builds the UI from components |
| **Vite 7** | Dev server and bundler (`pnpm dev`, `pnpm build`) |
| **React Router 7** | Page routing (`/`, `/login`, `/profile`) |
| **Tailwind CSS 4** | Styling with utility classes such as `bg-violet-500` and `flex` |
| **react-hook-form** | Handles form inputs on the login and create-task forms |
| **lucide-react** | Icons (User, Mail, Lock, X, Plus) |
| `@dnd-kit/*`, `clsx`, `tailwind-merge` | Installed but **not used** (drag and drop uses the browser's native HTML5 API) |

### Backend (`backend/`)
| Tool | What it's for |
|---|---|
| **Node.js** (ES modules, `"type": "module"`) | Runtime |
| **Express 5** | Web server and routing |
| **cors** | Lets the frontend (on a different domain) call the API |
| **jsonwebtoken** | Creates login tokens (JWT) |
| **dotenv** | Loads `.env` variables (`PORT`, `JWT_SECRET`) |
| **nodemon** | Restarts the server automatically on code changes in dev |

---

## 4. Running it locally

```bash
# Terminal 1 — backend
cd backend
pnpm install
pnpm dev            # nodemon, http://localhost:5000
# Must be run from inside backend/, because db.json is found relative to the current folder

# Terminal 2 — frontend
cd frontend
pnpm install
echo "VITE_API_URL=http://localhost:5000" > .env
pnpm dev            # http://localhost:5173
```

⚠️ For local development you **also** have to change the CORS origin in `backend/src/app.js` to `http://localhost:5173`. There's a commented-out line for it. Otherwise the browser blocks every request.

**Test accounts** (from `db.json`):
- Admin: `admin@example.com` / `admin123`
- Client: `john@example.com` / `john123`

---

## 5. Backend, file by file

```
backend/
├── nodemon.json            dev auto-restart config (watch src/, ignore data/)
├── data/db.json            THE DATABASE: { users: [...], tasks: [...] }
└── src/
    ├── server.js           entry point: loads .env, starts listening on PORT (default 5000)
    ├── app.js              builds the Express app: CORS, JSON parsing, logging, routes
    ├── routes/             maps URLs → controller functions
    │   ├── checkup.route.js   GET /  → "backend is running" health check
    │   ├── auth.routes.js     POST /api/auth/login, /api/auth/signup
    │   ├── task.routes.js     GET/POST /api/tasks, PATCH/DELETE /api/tasks/:id
    │   └── users.routes.js    GET /api/users
    ├── controllers/        the actual logic for each endpoint
    │   ├── auth.controller.js
    │   ├── task.controller.js
    │   └── users.controller.js
    └── utils/readWriteJson.js   readDB() / writeDB() helpers for db.json
```

### The pattern: Route → Controller → Util
This is a common Express structure:
1. **Route** says *"when a POST hits `/login`, call `login()`"*.
2. **Controller** does the work: reads input, applies logic, sends a response.
3. **Util** handles low-level details, here reading and writing the JSON file.

### `server.js` and `app.js`
`server.js` loads env vars and calls `app.listen()`. `app.js` sets up the middleware, in order:
1. `cors(...)`: only the Vercel frontend may call this API.
2. `express.json()`: parses JSON request bodies into `req.body`.
3. A logger that prints every request's method, path **and all headers**.
4. The routers, mounted at `/`, `/api/auth`, `/api/tasks` and `/api/users`.

### `utils/readWriteJson.js`
- `readDB()` reads `data/db.json` and parses it. If the file doesn't exist, it creates one with `{ users: [], tasks: [] }`.
- `writeDB(data)` overwrites the file with the new data.
- The path is `path.resolve("data/db.json")`, which is **relative to the folder you started node from**. That's why you must run from `backend/`.

### `auth.controller.js`
- **`login`** looks for a user with a matching email **and** password, then returns that user's data without the password, plus a **JWT token** valid for 7 days. If no user matches, it returns `401 Invalid credentials`.
- **`signup`** rejects the request if the email already exists. Otherwise it creates a user with a random UUID and **whatever fields the client sent**, saves the user, and returns it with a token.

### `task.controller.js`
- **`getTasks`** returns every task.
- **`createTask`** takes `title, description, status, important, assignedTo (a user id), createdBy`. It looks up the assignee, stores a small **copy** of that user's info (id, name, role) inside the task, and adds a `startTime`.
- **`updateTask`** merges whatever fields you send into the task (`{...old, ...updates}`). Drag and drop uses this to change `status`.
- **`deleteTask`** removes the task by id, or returns 404.

### `users.controller.js`
- **`getUsers`** returns all users with only `id, firstName, lastName, role`, so no emails or passwords. The frontend uses it to fill the "Assign to…" dropdown.

### Data shapes
```js
// User
{ id: "u1", firstName: "Amit", lastName: "Sharma",
  email: "admin@example.com", password: "admin123", role: "admin" | "client" }

// Task
{ id: "t7", title: "...", description: "...",
  status: "todo" | "in_progress" | "in_review" | "completed",
  important: true/false,
  assignedTo: { id, firstName, lastName, role },   // a copy of the user's info, not just an id
  createdBy: "u1",                                  // a plain user id
  startTime: "2026-01-05T11:00:00" }
```

---

## 6. Frontend, file by file

```
frontend/
├── index.html              the single HTML page; React mounts into <div id="root">
├── vite.config.js          Vite + React plugin + Tailwind plugin
└── src/
    ├── main.jsx            entry: renders <RouterProvider> into #root
    ├── Router.jsx          defines the 3 routes
    ├── index.css           Tailwind import + Google Fonts (Nunito, Ubuntu)
    ├── Pages/
    │   ├── App.jsx         "/"        → Header + Main on a diagonal-grid background
    │   ├── LoginPage.jsx   "/login"   → sign in / sign up form
    │   └── Dashboard.jsx   "/profile" → placeholder ("Dashboard Component")
    ├── components/
    │   ├── Header.jsx          logo, user name, dropdown (My Account / Logout), or Login button
    │   ├── Hero.jsx            landing banner shown when you're NOT logged in
    │   ├── Main.jsx            the board: loads data, holds the task state, renders 4 columns
    │   ├── TasksContainer.jsx  one column: filters tasks by status, handles drop and delete
    │   ├── TasksCard.jsx       one task card: draggable, shows title, badge, time, assignee
    │   ├── CreateTaskPopup.jsx modal form for admins to create a task
    │   └── VisualIndicator.jsx blue line under each card shown on hover (decorative)
    ├── api/                thin wrappers around fetch() for each backend endpoint
    │   ├── auth.api.js     loginUser, signupUser
    │   ├── tasks.api.js    fetchTasks, createTask, deleteTasks, updateTasks
    │   └── users.api.js    fetchUsers
    └── utils/
        ├── constants.js    BACKEND_URL = import.meta.env.VITE_API_URL
        ├── handelMousemove.js   (empty)
        └── loginFunctions.jsx   (empty)
```

### Component tree
```
main.jsx
└── RouterProvider
    ├── "/"        App
    │              ├── Header
    │              └── Main
    │                  ├── (not logged in) → Hero
    │                  └── (logged in)     → 4 × TasksContainer
    │                                          ├── n × TasksCard (+ VisualIndicator)
    │                                          └── CreateTaskPopup (admin, TO DO column only)
    ├── "/login"   LoginPage
    └── "/profile" Dashboard
```

### How "being logged in" works
There's no auth context or global state. After login or signup, the user object and token are saved in the browser's **`localStorage`**:
```js
localStorage.setItem("user", JSON.stringify(user));   // { id, firstName, role, token, ... }
localStorage.setItem("token", user.token);
```
Each component that needs the user reads `localStorage.getItem("user")` directly. If it's `null`, you're treated as logged out.

---

## 7. Walkthroughs of key flows

### A. Logging in
1. On `/login`, the user fills the form. `react-hook-form` collects the values.
2. `loginUser()` sends `POST /api/auth/login` with `{ email, password }`.
3. The backend finds the user and returns `{ id, firstName, ..., role, token }`.
4. The frontend saves this to `localStorage` and navigates to `/`.
5. `Header` now shows the user's name, and `Main` loads the board.

### B. Loading the board
1. `Main` sees a user in `localStorage`.
2. It calls `fetchTasks()` and `fetchUsers()` **in parallel** (`Promise.all`).
3. If the user is an **admin**, it keeps all tasks. Otherwise it keeps only tasks where `task.assignedTo.id === user.id`.
4. It renders 4 `TasksContainer`s and passes each one the **full** task list plus a `status`. Each column filters for its own status.

### C. Dragging a card (native HTML5 drag and drop)
1. `TasksCard` has `draggable="true"`. When a drag starts, it stores the task id: `e.dataTransfer.setData("draggedTaskId", task.id)`.
2. The column's `onDragOver` calls `e.preventDefault()`, which is required for a drop to be allowed.
3. On drop, the column reads the id and calls `onDropTask(taskId, status)`, which is `handleDropTask` in `Main`.
4. `handleDropTask` **updates the UI first**, moving the card instantly (an "optimistic update"). Then it sends `PATCH /api/tasks/:id { status }` to save the change. If the save fails, it only logs the error and does **not** undo the move.

### D. Creating a task (admin)
1. The admin clicks **+ Create** in the TO DO column, which opens `CreateTaskPopup` over a blurred backdrop.
2. The form has a title, description, "Important" checkbox, status, and an "Assign to…" dropdown filled from `/api/users`.
3. Submitting sends `POST /api/tasks` and then **re-fetches all tasks** to refresh the board.
4. Esc or ✕ closes the popup.

### E. Deleting a task
Hovering a card shows an ✕. Clicking it sends `DELETE /api/tasks/:id`. If that succeeds, the card is removed from state.

---

## 8. Known issues and things to improve

I found these while reading the code. They're ordered roughly by importance.

### 🔴 Security
1. **Passwords are stored in plain text** in `db.json`. They should be hashed, for example with `bcrypt`.
2. **JWT tokens are created but never checked.** No middleware verifies the `Authorization` header, so anyone can call `GET/POST/PATCH/DELETE /api/tasks` without logging in. The token currently does nothing.
3. **Role checks happen only in the frontend.** "Only admins can create" and "clients see only their tasks" are enforced in React, so anyone can bypass them by calling the API directly.
4. **Anyone can sign up as admin.** The signup form has a role dropdown, and the backend saves whatever `role` it receives.
5. **Signup spreads `req.body` into the user**, so a client can inject any extra fields.
6. **The logger prints all request headers**, including `Authorization` tokens, to the server logs.
7. **The JWT secret falls back to `"kanban_secret"`** if `JWT_SECRET` isn't set.
8. **`updateTask` merges any fields** you send, including `id`, `assignedTo` and `createdBy`.

### 🟠 Bugs
1. **`Main.jsx` breaks React's Rules of Hooks.** It does `if (user === null) return <Hero/>` *before* `useEffect`. React needs hooks to run in the same order on every render.
2. **Logout doesn't clear `token`.** `Header` removes only `"user"` from localStorage.
3. **The Header doesn't update without a reload.** It reads localStorage once on mount.
4. **After creating a task, a client would see every task.** `CreateTaskPopup` calls `setTasks(await fetchTasks())` without the admin/client filter. Only admins can create tasks today, so this doesn't show up yet.
5. **The Esc key listener in `CreateTaskPopup` is never removed.** The `useEffect` has no cleanup, so listeners pile up each time the popup opens.
6. **The users list is passed only to the TO DO column.** That's fine because Create exists only there, but it's fragile.
7. **Failed drag saves aren't rolled back.** The UI and server can drift out of sync.
8. **There's a stray ` `` ` line** in `LoginPage.jsx` (right before `return`). It's harmless but stray.
9. **The CORS origin is hardcoded.** Switching between local and production means editing code. Use an env var like `FRONTEND_URL`.
10. **The JSON-file database has no locking.** Two requests at the same time can overwrite each other's changes. The file is also committed to git, along with test users' passwords.

### 🟡 Cleanup
- Remove unused deps: `@dnd-kit/*`, `clsx`, `tailwind-merge`, and the backend's `crypto` package (Node has `crypto` built in).
- Delete the empty files: `utils/handelMousemove.js` and `utils/loginFunctions.jsx`.
- `Dashboard.jsx` (`/profile`) is just a placeholder.
- Remove `.vite/deps/` at the repo root from git, since it's a build cache.
- There are no tests (`"test": "echo Error..."`).
- Naming is inconsistent: "Kokuyo" vs "Kokuya" (in the `<title>`), "Kunban"/"KunBun" vs "Kanban", `deleteTasks`/`updateTasks` vs `createTask`.

---

## 9. Glossary

| Term | Meaning |
|---|---|
| **Kanban** | A way to track work by moving cards through columns that represent stages |
| **SPA** | Single Page App: one HTML page, and React swaps the content when you navigate |
| **REST API** | Endpoints like `GET /api/tasks` where the HTTP method says what action to take |
| **Express middleware** | A function that runs on every request before your route, e.g. `cors()` or `express.json()` |
| **CORS** | A browser rule that blocks requests to other domains unless the server allows them |
| **JWT** | JSON Web Token: a signed string proving who you are, sent in `Authorization: Bearer <token>` |
| **localStorage** | Key/value storage in the browser that survives page reloads |
| **Optimistic update** | Updating the UI before the server confirms, so the app feels fast |
| **Props** | Data passed from a parent React component to a child |
| **State (`useState`)** | Data a component keeps that causes a re-render when it changes |
| **`useEffect`** | Runs code after rendering, such as fetching data |
