# FSD Lab – Program 10
## Campus Placement Management System

**Scenario:** The Training and Placement Cell of an engineering college wants an online platform to manage
recruitment drives. Students can register for companies and recruiters can post opportunities.

This is the first program with **two collections**: **companies** and **students**. We build the same simple
**CRUD** (Create, Read, Update, Delete) **twice**. Only the names change. Then we add the **tasks**.

| # | Task | API | On the page |
|---|------|-----|-------------|
| 1 | Create registration forms | – (`frontend/index.html`) | the **Add Company** form and the **Student Registration** form |
| 2 | Manage company listings | the 4 APIs of `/api/companies` | **Add Company** + **All Companies** |
| 3 | Store student data | the 4 APIs of `/api/students` | **Student Registration** + **All Students** |
| 4 | Build recruiter dashboard | `GET /api/dashboard/:companyName` | **Recruiter Dashboard** card (Select / Reject) |
| 5 | Generate placement reports | `GET /api/report` | **Placement Report** card |

---

## 1. Folder structure (the same in all the programs)

```
pgm-10-campus-placement-management-system/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Company and Student schemas/models
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs (the list of APIs is at the top)
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── index.html         -> the page (2 forms, 2 tables, dashboard, report)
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
 script.js  ──fetch()──>  Express API  ──Mongoose───> placement.companies
            <──JSON─────               <────────────  placement.students
```

## 3. APIs

| | Method | URL | What it does |
|-|--------|-----|--------------|
| **CRUD companies** | `POST` | `/api/companies` | add a company |
| | `GET` | `/api/companies` | get all companies |
| | `PUT` | `/api/companies/:id` | update a company |
| | `DELETE` | `/api/companies/:id` | delete a company |
| **CRUD students** | `POST` | `/api/students` | register a student for a company |
| | `GET` | `/api/students` | get all students |
| | `PUT` | `/api/students/:id` | update a student (also used to select or reject) |
| | `DELETE` | `/api/students/:id` | delete a student |
| **Tasks** | `GET` | `/api/dashboard/:companyName` | the students of one company (Task 4) |
| | `GET` | `/api/report` | the placement report (Task 5) |

## 4. Database – two collections

Database `placement`:

**`companies`** – one document per company:
```js
{ companyName: "Tech One", jobRole: "Developer", salary: 6, createdAt: ..., updatedAt: ... }
```
**`students`** – one document per registration:
```js
{ studentName: "Ravi Kumar", registrationNumber: "CS101", branch: "CSE",
  companyName: "Tech One",      // the company the student registered for
  status: "Applied",            // Applied / Selected / Rejected
  createdAt: ..., updatedAt: ... }
```
Both collections start **empty**. Add the companies first, because a student must choose a company.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-10-campus-placement-management-system` folder.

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
Connected to MongoDB -> mongodb://127.0.0.1:27017/placement
Server is running. Open http://localhost:5010 in your browser
```

**Step 4 – open http://localhost:5010 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

**First the CRUD**

1. **Companies** (Tasks 1, 2) – add these 2 companies:

   | Company Name | Job Role | Salary (LPA) |
   |--------------|----------|--------------|
   | Tech One | Developer | 6 |
   | Data Works | Tester | 4.5 |

2. **Students** (Tasks 1, 3) – register these 3 students. The Company list has the 2 companies from step 1:

   | Student Name | Registration No. | Branch | Company |
   |--------------|------------------|--------|---------|
   | Ravi Kumar | CS101 | CSE | Tech One |
   | Priya Sharma | EC102 | ECE | Tech One |
   | Arjun Rao | ME103 | ME | Data Works |

   Every new student has the status **Applied**.
3. Click **Save Company** or **Register Student** with an empty form → red error from the schema (*... is required*).
4. **Update** – **Edit** Data Works → salary `5` → **Update Company**.

**Then the tasks**

5. **Task 4** – in the **Recruiter Dashboard** choose *Tech One* → Ravi and Priya are shown.
   Click **Select** for Ravi → *"Ravi Kumar" is Selected*. Click **Reject** for Priya → *"Priya Sharma" is Rejected*.
6. **Task 5** – the **Placement Report** shows Companies **2**, Registrations **3**, Selected **1**, and this table:

   | Company | Salary (LPA) | Applied | Selected |
   |---------|--------------|---------|----------|
   | Tech One | 6 | 2 | 1 |
   | Data Works | 5 | 1 | 0 |

7. **Delete** – delete a student or a company → the dashboard and the report change by themselves.

See the data in MongoDB: `mongosh` → `use placement` → `db.companies.find()` and `db.students.find()`

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5010` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| `Student validation failed: ... companyName ... is required` | no company was chosen | add a company first, then choose it |
| A company shows 0 students after its name was changed | the students still have the old name | **Edit** the students and choose the new name |

## 8. Viva questions

1. Why do we need two collections here, and not one?
2. How does a student document know its company? (it stores `companyName`)
3. What is the difference between `Student.find()` and `Student.find({ companyName: "Tech One" })`?
4. Which API is used when the recruiter clicks **Select**? What does it send?
5. How does `/api/report` count the students of each company?
6. What do `enum` and `default` mean for the field `status`?
7. What is the `onchange` event of a dropdown?
8. Which parts of the company CRUD and the student CRUD are the same? What changes?
