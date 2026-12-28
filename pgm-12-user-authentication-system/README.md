# FSD Lab – Program 12
## User Authentication System

**Scenario:** A startup company wants to secure access to its employee portal. Users can register, login, and
access protected pages using authentication and authorization techniques.

| Part of the task | API | On the page |
|------------------|-----|-------------|
| Register | `POST /api/register` | **Register** form |
| Login | `POST /api/login` | **Login** form |
| Protected page 1 – **authentication** | `GET /api/portal/profile` | **My Profile**: only for a logged in user |
| Protected page 2 – **authorization** | `GET`, `PUT`, `DELETE /api/portal/users` | **All Users**: only for an admin |

**Two words the students must know:**

| Word | Question | Example | Error |
|------|----------|---------|-------|
| **Authentication** | *Who are you?* | login with email and password | **401** – please login first |
| **Authorization** | *What are you allowed to do?* | only an admin can delete a user | **403** – you are not allowed |

> **MERN Stack:** M = MongoDB, E = Express, N = Node.js. In place of React (R) we use plain HTML, CSS and
> JavaScript, the same as in all the other programs. The backend is exactly the same with React.

---

## 1. Folder structure (the same in all the programs)

```
pgm-12-user-authentication-system/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + User schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs (the list of APIs is at the top)
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── index.html         -> the page (register, login, 2 protected pages)
│   └── script.js          -> calls the APIs using fetch()
├── .gitignore             -> tells Git not to upload node_modules
├── RECORD.md              -> what to write in the lab record
└── README.md              -> this file
```

| Want to understand... | Read |
|-----------------------|------|
| the database (schema, fields, sample document) | [backend/db/README.md](backend/db/README.md) |
| the APIs | [backend/README.md](backend/README.md) |
| what to write in the record book | [RECORD.md](RECORD.md) |

## 2. How the parts talk to each other

```
 Browser                  Backend                     Database
 ──────────               ─────────────────           ──────────────────
 index.html               server.js + api.js          MongoDB
 script.js  ──fetch()──>  Express API  ──Mongoose───> employeeportal.users
            <──JSON─────               <────────────  (1 document per user)
```

**How the login works:**

```
 1. REGISTER   password "asha123"  → changed into a HASH "9f2c81..." → only the hash is saved
 2. LOGIN      email + password    → correct? → the server makes a TOKEN and sends it to the browser
 3. PORTAL     the browser sends the token with every request
                  no token / wrong token   → 401
                  token of an employee     → My Profile opens, All Users → 403
                  token of an admin        → both open
 4. LOGOUT     the server deletes the token → it does not work any more
```

## 3. APIs

| | Method | URL | What it does | Who can use it? |
|-|--------|-----|--------------|-----------------|
| **CRUD Create** | `POST` | `/api/register` | register a new user | everybody |
| **Login** | `POST` | `/api/login` | check email and password, send a token | everybody |
| **Protected** | `GET` | `/api/portal/profile` | details of the logged in user | logged in users |
| | `POST` | `/api/portal/logout` | the token stops working | logged in users |
| **CRUD Read** | `GET` | `/api/portal/users` | get all users | only an admin |
| **CRUD Update** | `PUT` | `/api/portal/users/:id` | change the role of a user | only an admin |
| **CRUD Delete** | `DELETE` | `/api/portal/users/:id` | delete a user | only an admin |

Easy to remember: everything under **`/api/portal`** needs a **login**, and everything under
**`/api/portal/users`** also needs an **admin**.

## 4. Database – one collection

Database `employeeportal`, collection `users`, one document per user:
```js
{ name: "Asha Rao", email: "asha@example.com",
  password: "9f2c81...",        // the HASH, never the real password
  salt: "4be07a...",            // random text used to make the hash
  role: "admin",                // admin / employee
  token: "c1f0a9e2-...",        // empty when the user is logged out
  createdAt: ..., updatedAt: ... }
```
The collection starts **empty**. The **first** user who registers becomes the **admin**.

**No new packages:** the hash and the token are made with `crypto`, which is already inside Node.js.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-12-user-authentication-system` folder.

**Step 1 – go into the backend folder**
```bash
cd backend
```

**Step 2 – install the packages** (only the first time; this creates `backend/node_modules`)
```bash
npm install --registry=https://registry.npmjs.org/
```

**Step 3 – start the server**
```bash
npm start
```
You should see:
```
Connected to MongoDB -> mongodb://127.0.0.1:27017/employeeportal
Server is running. Open http://localhost:5012 in your browser
```

**Step 4 – open http://localhost:5012 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

(Use only a made-up password here, never your real one.)

1. **Before login** – both protected pages show red: *401: Please login first*.
2. **Register** – `Asha Rao`, `asha@example.com`, `asha123` → *"Asha Rao" registered as admin* (she is the first user).
3. **Register** – `Ravi Kumar`, `ravi@example.com`, `ravi123` → *"Ravi Kumar" registered as employee*.
4. Register `ravi@example.com` again → red *This email is already registered*.
5. **Login** as Ravi with a wrong password → red *Wrong email or password*.
6. **Authentication** – login as Ravi with `ravi123` → **My Profile** opens.
7. **Authorization** – Ravi is logged in, but **All Users** shows red: *403: Only an admin can open this page*.
8. **Logout**, then login as Asha (`asha123`) → now **All Users** opens too.
9. **Update** – click **Make admin** for Ravi → his role changes. Click **Make employee** to change it back.
10. Try **Delete** on Asha herself → red *You cannot delete yourself*.
11. **Refresh the page** (F5) → Asha is still logged in, because the browser keeps the token.
    See it: **F12 → Application → Local Storage**.

**Show the hash:** `mongosh` → `use employeeportal` → `db.users.find()` → nobody can read the password, not even we.

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5012` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| *Please login first* after you were logged in | you logged in again in another browser (one user has only one token) | login again |
| You forgot the admin password | passwords cannot be read from the database | delete all users: `db.users.deleteMany({})`, then register again |

## 8. Viva questions

1. What is the difference between authentication and authorization?
2. Why do we never save the real password in the database?
3. What is a hash? Can we change a hash back into the password?
4. What is a salt? Why do we need it?
5. What is a token? Where does the browser keep it, and how does it send it?
6. What is middleware? What does `next()` do?
7. What is the difference between the status codes 401 and 403?
8. Why does the server give the same message for a wrong email and a wrong password?
