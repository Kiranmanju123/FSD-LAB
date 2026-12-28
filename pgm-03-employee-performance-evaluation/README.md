# FSD Lab – Program 3
## Employee Performance Evaluation System

**Scenario:** The Human Resources department of a software company wants to automate employee performance
evaluation. The application should maintain employee details and determine promotion eligibility.

First we build simple **CRUD** (Create, Read, Update, Delete) for **employees**. Then we add the **tasks**.

| # | Task | API | On the page |
|---|------|-----|-------------|
| 1 | Create employee objects | `POST /api/employees` | the **Add Employee** form makes one object (shown after saving) |
| 2 | Store employee details | `POST /api/employees` | **Save Employee** stores it in MongoDB |
| 3 | Add promotion eligibility dynamically | `PUT /api/promotion` | **Promotion Eligibility** card |
| 4 | Display employee reports | `GET /api/report` | **Employee Report** card |
| 5 | Iterate through object properties | `GET /api/properties/:id` | **Details** button → **Object Properties** card |

---

## 1. Folder structure (the same in all the programs)

```
pgm-03-employee-performance-evaluation/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Employee schema/model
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
 script.js  ──fetch()──>  Express API  ──Employee───> company.employees
            <──JSON─────               <────────────  (1 document per employee)
```

## 3. APIs

| | Method | URL | What it does |
|-|--------|-----|--------------|
| **CRUD** | `POST` | `/api/employees` | add an employee (Tasks 1, 2) |
| | `GET` | `/api/employees` | get all employees |
| | `PUT` | `/api/employees/:id` | update an employee |
| | `DELETE` | `/api/employees/:id` | delete an employee |
| **Tasks** | `PUT` | `/api/promotion` | add `promotionEligible` to every employee (Task 3) |
| | `GET` | `/api/report` | the employee report (Task 4) |
| | `GET` | `/api/properties/:id` | every property of one employee (Task 5) |

## 4. Database – one collection

Database `company`, collection `employees`, one document per employee:
```js
{ employeeId: "EMP101", name: "Ravi Kumar", department: "Development",
  experience: 5, rating: 4.5, createdAt: ..., updatedAt: ...,
  promotionEligible: true }          // added later by Task 3
```
**Promotion rule:** rating **more than 3.8** → eligible. (Exactly 3.8 is **not** eligible.)

The collection starts **empty**. Students add employees from the page.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-03-employee-performance-evaluation` folder.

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
Connected to MongoDB -> mongodb://127.0.0.1:27017/company
Server is running. Open http://localhost:5003 in your browser
```

**Step 4 – open http://localhost:5003 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

**First the CRUD**

1. **Create** (Tasks 1, 2) – add these 4 employees. After each save, the stored **object** is shown under the form.

   | Employee ID | Name | Department | Experience | Rating |
   |-------------|------|------------|------------|--------|
   | EMP101 | Ravi Kumar | Development | 5 | 4.5 |
   | EMP102 | Priya Sharma | Testing | 2 | 4.8 |
   | EMP103 | Arjun Rao | Development | 6 | 3.5 |
   | EMP104 | Sneha Patil | Design | 4 | 4 |

2. Click **Save Employee** with an empty form → red error from the schema (`Path employeeId is required` ...).
3. **Read** – the table shows the 4 employees.
4. **Update** – **Edit** Arjun → rating `3.8` → **Update Employee**.
5. **Delete** – click **Delete** on an employee → **OK** → it is removed. (Add it back for the next steps.)

**Then the tasks**

6. **Task 5** – click **Details** on Ravi → **9 properties**. There is **no** `promotionEligible` yet.
7. **Task 3** – click **Evaluate Promotion** → *Promotion eligibility added to 4 employee(s)*.
   Ravi, Priya, Sneha → **Eligible**. Arjun (3.8 is not **more** than 3.8) → **Not eligible**.
   The Task 5 box now shows **10 properties**: `promotionEligible: true` was **added** to the object.
8. **Task 4** – the report: Total **4**, Eligible **3**, Not Eligible **1**, Not Evaluated **0**, Average **4.3**.
9. Edit Arjun → rating `3.9`. He still says *Not eligible* – click **Evaluate Promotion** again → *Eligible*.

See the data in MongoDB: `mongosh` → `use company` → `db.employees.find()`

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5003` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| `Employee validation failed: ... is required` | a form box was left empty | fill all the boxes |

## 8. Viva questions

1. What does CRUD stand for? Which HTTP method is used for each?
2. What is an object in JavaScript? How is it different from an array?
3. How do we add a new property to an object that already exists? (`employee.promotionEligible = true`)
4. What does `for...in` give us – the keys or the values? How do we get the value of a key?
5. Why do we call `toObject()` before the `for...in` loop?
6. Why does Ravi have 9 properties before Task 3 and 10 after?
7. What does `toFixed(1)` do?
8. What is the difference between `req.params` and `req.body`?
