# FSD Lab – 12 Programs

All 12 programs are built in **exactly the same way**. Once a student understands Program 1,
every other program looks familiar: same folders, same backend pattern, same page layout, same colours.

| # | Program | Folder | Database → collection | Open in browser |
|---|---------|--------|-----------------------|-----------------|
| 1 | Online Grocery Store Inventory Management | `pgm-01-online-grocery-store-inventory` | `grocery` → `products` | http://localhost:5001 |
| 2 | Student Admission Portal | `pgm-02-student-admission-portal` | `admission` → `admissions` | http://localhost:5002 |
| 3 | Employee Performance Evaluation System | `pgm-03-employee-performance-evaluation` | `company` → `employees` | http://localhost:5003 |
| 4 | Smart Photo Gallery Website | `pgm-04-smart-photo-gallery` | `gallery` → `photos` | http://localhost:5004 |
| 5 | Hospital Issue Tracking Dashboard | `pgm-05-hospital-issue-tracking-dashboard` | `hospital` → `issues` | http://localhost:5005 |
| 6 | Digital Bank Account Counter | `pgm-06-digital-bank-account-counter` | `bank` → `accounts` | http://localhost:5006 |
| 7 | E-Commerce Product API | `pgm-07-ecommerce-product-api` | `ecommerce` → `products` | http://localhost:5007 |
| 8 | Restaurant Management System | `pgm-08-restaurant-management-system` | `restaurant` → `dishes` | http://localhost:5008 |
| 9 | Smart Library Management Portal | `pgm-09-smart-library-management-portal` | `library` → `books` | http://localhost:5009 |
| 10 | Campus Placement Management System | `pgm-10-campus-placement-management-system` | `placement` → `companies`, `students` | http://localhost:5010 |
| 11 | Weather Information Dashboard | `pgm-11-weather-information-dashboard` | `weather` → `cities` | http://localhost:5011 |
| 12 | User Authentication System | `pgm-12-user-authentication-system` | `employeeportal` → `users` | http://localhost:5012 |

The port is always **5000 + the program number** (Program 1 → 5001, Program 12 → 5012), so all 12 can even run at
the same time.

---

## How to run any program

MongoDB must be running. Then, in a terminal (example for Program 1):

```bash
cd pgm-01-online-grocery-store-inventory/backend
npm install --registry=https://registry.npmjs.org/
npm start
```
Open **http://localhost:5001**. To stop: `Ctrl + C`. (`npm install` is needed only the first time.)

---

## What is the same in every program

**1. Folder structure**
```
pgm-NN-.../
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + ONE schema/model
│   │   └── README.md
│   ├── server.js          -> the same in all 12 programs (only the PORT changes)
│   ├── api.js             -> CRUD APIs first, then the task APIs
│   ├── package.json       -> express, mongoose, cors
│   └── README.md
├── frontend/
│   ├── index.html         -> the page
│   └── script.js          -> fetch() calls
├── .gitignore
├── RECORD.md              -> the lab record (8 parts, about 5–6 pages)
└── README.md              -> how to run + what to try in class
```
(Program 4 also has `frontend/images` for its photos.)

**2. Backend**
- One collection per program, with `{ timestamps: true }`. Only **Program 10** has two (companies and students),
  so it has the same 4 CRUD APIs two times.
- `api.js` starts with a comment that lists all the APIs.
- First the 4 **CRUD** APIs: `POST`, `GET`, `PUT /:id`, `DELETE /:id`. Then the **task** APIs.
- Every API has the same shape: `try { ... res.json(...) } catch (error) { res.status(500)... }`.
- No helper files and no extra checks. The rules are in the schema (`required`, `enum`, `min`, `default`).
  Only **Program 7** (validation is one of its tasks) and **Program 12** (register and login) also check the data
  inside `api.js`.
  Task logic uses only simple `for` loops and `if / else`.

**3. Frontend (the page)**
- The same CSS in all 12 pages (the first part of the `<style>` is identical).
- The same order on every page:
  1. **Form** – Create / Update (one button: Save ↔ Update, plus Cancel)
  2. **Table** – Read / Delete (Edit and Delete buttons on every row)
  3. **One card for each task**, in task order

  Only **Program 12** has another order, because a user must first register and login: Register → Login → the two
  protected pages.
- A small **yellow label** on each card says which task it is for (`Task 3`, `CRUD: Read / Delete` …).
- `script.js` has the same parts everywhere: `API_URL`, `showMessage()`, `clearForm()`,
  `refreshPage()`, then the CRUD functions, then one function for each task.
  `createX()` and `updateX()` first read the form boxes into one object, then send it with `fetch`.
  Every `fetch` does the same 3 steps: call → read JSON → red error or green result.
- **Frontend teaching guide:** [FRONTEND-GUIDE.md](FRONTEND-GUIDE.md) (uses Program 6 as the example).

**4. Documents (in every program)**

| File | For |
|------|-----|
| `README.md` | tasks, APIs, how to run, what to try in class, common errors, viva questions |
| `backend/README.md` | every API explained |
| `backend/db/README.md` | the schema explained line by line |
| `RECORD.md` | what students write in the record book (about 5–6 pages) |

---

## Notes for the teacher

- **Program 5, Task 1 "Create React components":** to keep all the programs in plain HTML, CSS and
  JavaScript, the components are plain JavaScript functions that return a piece of the page
  (`StatusBadge`, `IssueRow`, `IssueItem`) – the same idea as a React component.
- **Program 7, Task 5 "Test APIs using JSON data":** use **Postman**. The steps and the JSON data to copy are in
  the program's README, section 7. Without Postman, the last card on the page does the same thing.
- **Program 11** needs the **internet** for the weather (the CRUD works without it). It uses two free public APIs,
  with no account and no key. The free city search allows about **1 search per second**, so let the students click
  one after the other, not all at the same moment.
- **Program 12 "MERN Stack":** again plain HTML, CSS and JavaScript in place of React. The password hash and the
  login token are made with `crypto`, which is already inside Node.js, so there is **no new package** to install.
  The **first** user who registers becomes the **admin**.
- **Records:** `server.js` is written in full only in the records of Program 1 and Program 7 (where creating the
  server is Task 1). The other records say "same as Program 1, only the PORT changes", to save a page.
- All collections start **empty**. Each program's README has the exact data to type in class and the
  results to expect.
