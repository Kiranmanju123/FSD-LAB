# FSD Lab – Program 2
## Student Admission Portal

**Scenario:** A university is developing an online admission portal to automate student registration.
The system should validate applicant information, process registration numbers, and extract department
details from admission records.

First we build simple **CRUD** (Create, Read, Update, Delete) for **admissions**. Then we add the **tasks**.

| # | Task | API | On the page |
|---|------|-----|-------------|
| 1 | Read admission details from the user | `POST /api/admissions` | the **New Admission** form |
| 2 | Calculate string length | `GET /api/name-length` | **Name Length** card |
| 3 | Extract department code | `GET /api/department-code` | **Department Code** card |
| 4 | Replace department names | `PUT /api/replace-department` | **Replace Department Name** card |
| 5 | Validate registration numbers using palindrome checking | `GET /api/palindrome` | **Registration Number Check** card |

---

## 1. Folder structure (the same in all the programs)

```
pgm-02-student-admission-portal/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Admission schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs: CRUD first, then the tasks
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── index.html         -> the page (form, table, one card for each task)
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
 script.js  ──fetch()──>  Express API  ──Admission──> admission.admissions
            <──JSON─────               <────────────  (1 document per student)
```

## 3. APIs

| | Method | URL | What it does |
|-|--------|-----|--------------|
| **CRUD** | `POST` | `/api/admissions` | add an admission (Task 1) |
| | `GET` | `/api/admissions` | get all admissions |
| | `PUT` | `/api/admissions/:id` | update an admission |
| | `DELETE` | `/api/admissions/:id` | delete an admission |
| **Tasks** | `GET` | `/api/name-length` | length of each student name (Task 2) |
| | `GET` | `/api/department-code` | department code of each admission (Task 3) |
| | `PUT` | `/api/replace-department` | replace text in all department names (Task 4) |
| | `GET` | `/api/palindrome` | Valid / Invalid registration number (Task 5) |

## 4. Database – one collection

Database `admission`, collection `admissions`, one document per student:
```js
{ studentName: "Ravi Kumar", registrationNumber: "12321",
  department: "Computer Science and Engineering", createdAt: ..., updatedAt: ... }
```
The collection starts **empty**. Students add admissions from the page.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-02-student-admission-portal` folder.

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
Connected to MongoDB -> mongodb://127.0.0.1:27017/admission
Server is running. Open http://localhost:5002 in your browser
```

**Step 4 – open http://localhost:5002 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

**First the CRUD**

1. **Create** (Task 1) – add these 3 admissions:

   | Student Name | Registration No. | Department |
   |--------------|------------------|------------|
   | Ravi Kumar | 12321 | Computer Science and Engineering |
   | Meena Gowda | 12345 | Mechanical Engg |
   | Arjun Rao | 45653 | Department of Civil Engg |

2. Click **Save Admission** with an empty form → red error from the schema (`Path studentName is required` ...).
3. **Read** – the table shows the 3 admissions.
4. **Update** – Arjun's registration number was typed wrong. **Edit** Arjun Rao → `45654` → **Update Admission**.
5. **Delete** – click **Delete** on an admission → **OK** → it is removed. (Add it back for the next steps.)

**Then the tasks** (Tasks 2, 3, 5 update by themselves after every change)

6. **Task 2** – lengths: Ravi Kumar **10**, Meena Gowda **11**, Arjun Rao **9** (the space is counted).
7. **Task 3** – codes: **CSE**, **ME**, **DCE** ("and" and "of" are skipped).
8. **Task 4** – Old `Engg`, New `Engineering` → *"Engg" replaced with "Engineering" in 2 record(s)*.
   Empty boxes → red *Type both the old name and the new name*.
9. **Task 5** – 12321 **Valid**, 12345 **Invalid** (reversed 54321), 45654 **Valid**.

See the data in MongoDB: `mongosh` → `use admission` → `db.admissions.find()`

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5002` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| `Admission validation failed: ... is required` | a form box was left empty | fill all the boxes |

## 8. Viva questions

1. What does CRUD stand for? Which HTTP method is used for each?
2. Why is the length of "Ravi Kumar" 10 and not 9?
3. What does `split(" ")` return for "Computer Science and Engineering"?
4. How do we get the first letter of a word? (`word[0]`)
5. What does `replace()` do? What does `includes()` return?
6. What do `split("")`, `reverse()` and `join("")` do in the palindrome check?
7. Why is `registrationNumber` a String and not a Number?
8. What is the difference between `req.params` and `req.body`?
