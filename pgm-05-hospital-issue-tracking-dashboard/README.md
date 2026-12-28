# FSD Lab – Program 5
## Hospital Issue Tracking Dashboard

**Scenario:** A multi-specialty hospital receives numerous maintenance requests related to medical equipment,
software systems, and networking devices. The IT department requires a dashboard to track issues.

First we build simple **CRUD** (Create, Read, Update, Delete) for **issues**. Then we add the **tasks**.

| # | Task | API | On the page |
|---|------|-----|-------------|
| 1 | Create React components | – (browser) | `StatusBadge`, `IssueRow`, `IssueItem` functions in `script.js` |
| 2 | Display issue title and description | `GET /api/issues` | **All Issues** table: title in bold, description below |
| 3 | Show issue status | `GET /api/status-count` | coloured status label + **Issue Status** counts |
| 4 | Organize issue data | `GET /api/organize` | **Issues by Category**: 3 lists |
| 5 | Render dynamic lists | `GET /api/status/:status` | **Issues by Status**: the list is built again for the chosen status |

> **Task 1 and React:** all the programs use plain HTML, CSS and JavaScript, so the students see the same
> code style everywhere. A React component is a **function that returns a piece of the page**. We write
> our components the same way, as plain JavaScript functions that return HTML text:
> `StatusBadge(status)`, `IssueRow(issue, number)` and `IssueItem(issue)`.

---

## 1. Folder structure (the same in all the programs)

```
pgm-05-hospital-issue-tracking-dashboard/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Issue schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs: CRUD first, then the tasks
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── index.html         -> the page (form, table, one card for each task)
│   └── script.js          -> components (Task 1) + calls the APIs using fetch()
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
 script.js  ──fetch()──>  Express API  ──Issue──────> hospital.issues
            <──JSON─────               <────────────  (1 document per issue)
```

## 3. APIs

| | Method | URL | What it does |
|-|--------|-----|--------------|
| **CRUD** | `POST` | `/api/issues` | add an issue |
| | `GET` | `/api/issues` | get all issues (Task 2) |
| | `PUT` | `/api/issues/:id` | update an issue (for example its status) |
| | `DELETE` | `/api/issues/:id` | delete an issue |
| **Tasks** | `GET` | `/api/status-count` | how many issues are Open, In Progress, Resolved (Task 3) |
| | `GET` | `/api/organize` | issues in 3 groups by category (Task 4) |
| | `GET` | `/api/status/:status` | issues with one status, for the dynamic list (Task 5) |

## 4. Database – one collection

Database `hospital`, collection `issues`, one document per issue:
```js
{ title: "ECG machine not printing", description: "The ECG machine in ICU stops after 2 pages",
  category: "Medical Equipment",        // Medical Equipment / Software Systems / Networking Devices
  priority: "High",                     // Low / Medium / High
  status: "Open",                       // Open / In Progress / Resolved  (new issues start as Open)
  createdAt: ..., updatedAt: ... }
```
The collection starts **empty**. Students add issues from the page.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-05-hospital-issue-tracking-dashboard` folder.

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
Connected to MongoDB -> mongodb://127.0.0.1:27017/hospital
Server is running. Open http://localhost:5005 in your browser
```

**Step 4 – open http://localhost:5005 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

**First the CRUD**

1. **Create** – report these 4 issues (leave Status as *Open*):

   | Title | Description | Category | Priority |
   |-------|-------------|----------|----------|
   | ECG machine not printing | The ECG machine in ICU stops after 2 pages | Medical Equipment | High |
   | Billing software slow | Patient bills take 2 minutes to open | Software Systems | Medium |
   | No Wi-Fi in Ward 3 | Nurses cannot open patient records on tablets | Networking Devices | High |
   | X-ray printer jam | Films get stuck in the printer | Medical Equipment | Low |

2. Click **Save Issue** with an empty form → red error from the schema (`Path title is required` ...).
3. **Read** – the **All Issues** table shows the 4 issues.
4. **Update** – **Edit** *Billing software slow* → Status `In Progress` → **Update Issue**.
   **Edit** *No Wi-Fi in Ward 3* → Status `Resolved` → **Update Issue**.
5. **Delete** – click **Delete** on an issue → **OK** → it is removed. (Add it back for the next steps.)

**Then the tasks**

6. **Task 1** – open `script.js` and show the 3 components. Every table row and every list item is made by them.
7. **Task 2** – each row shows the **title** in bold and the **description** below it.
8. **Task 3** – status labels: red *Open*, blue *In Progress*, green *Resolved*.
   **Issue Status** shows Total **4**, Open **2**, In Progress **1**, Resolved **1**.
9. **Task 4** – Medical Equipment → *ECG machine*, *X-ray printer* · Software Systems → *Billing software* ·
   Networking Devices → *No Wi-Fi in Ward 3*.
10. **Task 5** – choose `Open` → 2 issues, `In Progress` → 1, `Resolved` → 1. The list is built again every time.

See the data in MongoDB: `mongosh` → `use hospital` → `db.issues.find()`

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5005` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| `Issue validation failed: ... is required` | a form box was left empty | fill Title, Description, Category, Priority |
| `... is not a valid enum value` | a value that is not in the schema's list | choose from the dropdown |

## 8. Viva questions

1. What does CRUD stand for? Which HTTP method is used for each?
2. What is a component? How is `IssueRow(issue, number)` like a React component?
3. Why do we use one component many times?
4. What is `enum` in a Mongoose schema? What does `default: "Open"` do?
5. What does `countDocuments()` return?
6. What is the difference between `Issue.find()` and `Issue.find({ status: "Open" })`?
7. Why do we use `encodeURIComponent()` for the status `In Progress`?
8. What is the difference between `req.params` and `req.body`?
