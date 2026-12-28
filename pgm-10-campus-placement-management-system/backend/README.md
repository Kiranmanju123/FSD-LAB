# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD for companies + 4 CRUD for students + 2 tasks (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + Company and Student schemas/models (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (Company, Student)
```

**Run everything from inside this `backend` folder:**
```bash
cd backend
npm install --registry=https://registry.npmjs.org/
npm start
```

---

## 1. All APIs (at a glance)

| No | What | Method | URL | Send | Get back |
|----|------|--------|-----|------|----------|
| 1 | Create company | `POST` | `/api/companies` | `{ companyName, jobRole, salary }` | `{ message, company }` |
| 2 | Read companies | `GET` | `/api/companies` | – | array of companies |
| 3 | Update company | `PUT` | `/api/companies/:id` | the fields to change | `{ message, company }` |
| 4 | Delete company | `DELETE` | `/api/companies/:id` | – | `{ message }` |
| 5 | Create student | `POST` | `/api/students` | `{ studentName, registrationNumber, branch, companyName }` | `{ message, student }` |
| 6 | Read students | `GET` | `/api/students` | – | array of students |
| 7 | Update student | `PUT` | `/api/students/:id` | the fields to change, e.g. `{ status }` | `{ message, student }` |
| 8 | Delete student | `DELETE` | `/api/students/:id` | – | `{ message }` |
| 9 | Task 4 | `GET` | `/api/dashboard/:companyName` | – | array of students of that company |
| 10 | Task 5 | `GET` | `/api/report` | – | `{ companies, registrations, selected, rows }` |

Open a `GET` API in the browser to see its JSON: http://localhost:5010/api/report

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 10 → `5010`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5010
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5010
```

---

## 3. api.js – all the APIs

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then tasks)
 ├── 2. imports              express, Company, Student
 ├── 3. router               const router = express.Router();
 ├── 4. the 8 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task APIs        Task 4 (dashboard), Task 5 (report)
 └── 6. export               module.exports = router;
```

### Every API has the same pattern
```js
router.get("/api/something", async function (req, res) {
  try {
    // 1. work with MongoDB (Company.find / create / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

**No extra checks:** the rules are in `db/schema.js` (`required`, `default`, `enum`). An empty box →
*Path ... is required.* → **500** with that message.

**Why are the task URLs not under `/api/companies/...`?** `PUT` and `DELETE /api/companies/:id` match **any**
word after `/api/companies/`. Giving the tasks their own URLs keeps them apart.

---

## 4. The CRUD APIs (Tasks 2 and 3)

There are two collections, so we write the same 4 APIs **two times**. Only the names change:

| API | Companies (Task 2) | Students (Task 3) |
|-----|--------------------|-------------------|
| Create | `Company.create(req.body)` | `Student.create(req.body)` |
| Read | `Company.find()` | `Student.find()` |
| Update | `Company.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` | `Student.findByIdAndUpdate(...)` (the same) |
| Delete | `Company.findByIdAndDelete(req.params.id)` | `Student.findByIdAndDelete(req.params.id)` |

---

## 5. The task APIs

### Task 4 – Recruiter dashboard: `GET /api/dashboard/Tech%20One`
```js
const students = await Student.find({ companyName: req.params.companyName });
```
Only the students who registered for this company. (`%20` is a space in a URL.)

The **Select** and **Reject** buttons do not need a new API. They use the normal **Update** API of a student
and send only one field: `PUT /api/students/:id` with `{ "status": "Selected" }`.

### Task 5 – Placement report: `GET /api/report`
```js
const rows = [];
for (const company of companies) {
  const name = company.companyName;
  const applied = await Student.countDocuments({ companyName: name });                     // all who registered
  const placed = await Student.countDocuments({ companyName: name, status: "Selected" });  // only the selected
  rows.push({ companyName: name, salary: company.salary, applied: applied, selected: placed });
}
```
One row for each company. `countDocuments({ ... })` = **how many** documents match (a number).
```json
{ "companies": 2, "registrations": 3, "selected": 1,
  "rows": [ { "companyName": "Tech One",   "salary": 6, "applied": 2, "selected": 1 },
            { "companyName": "Data Works", "salary": 5, "applied": 1, "selected": 0 } ] }
```

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, report sent, company or student updated or deleted |
| 201 | Created | company or student saved |
| 500 | Server error | empty box (`required`), wrong status (`enum`), MongoDB stopped, wrong id |
