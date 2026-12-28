# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD + 3 tasks (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + Employee schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (Employee model)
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
| 1 | Create (Tasks 1, 2) | `POST` | `/api/employees` | `{ employeeId, name, department, experience, rating }` | `{ message, employee }` |
| 2 | Read | `GET` | `/api/employees` | – | array of employees |
| 3 | Update | `PUT` | `/api/employees/:id` | the fields to change | `{ message, employee }` |
| 4 | Delete | `DELETE` | `/api/employees/:id` | – | `{ message }` |
| 5 | Task 3 | `PUT` | `/api/promotion` | – | `{ message }` |
| 6 | Task 4 | `GET` | `/api/report` | – | `{ total, eligible, notEligible, notEvaluated, averageRating }` |
| 7 | Task 5 | `GET` | `/api/properties/:id` | – | `{ message, properties }` |

Open a `GET` API in the browser to see its JSON: http://localhost:5003/api/report

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 3 → `5003`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5003
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5003
```

---

## 3. api.js – all the APIs

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then tasks)
 ├── 2. imports              express, Employee model
 ├── 3. router               const router = express.Router();
 ├── 4. the 4 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task APIs        Task 3, Task 4, Task 5
 └── 6. export               module.exports = router;
```

### Every API has the same pattern
```js
router.get("/api/something", async function (req, res) {
  try {
    // 1. work with MongoDB (Employee.find / create / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

**No extra checks:** the rules are in `db/schema.js` (`required`, `type: Number`). An empty box →
*Path `name` is required.* → **500**. The form sends `"5"` (text); Mongoose changes it to the number `5`.

**Why are the task URLs not under `/api/employees/...`?** `PUT /api/employees/:id` matches **any** word
after `/api/employees/` – Express would think `promotion` is an `:id`. So the tasks have their own URLs.

---

## 4. The CRUD APIs

| API | Code |
|-----|------|
| Create (Tasks 1, 2) | `Employee.create(req.body)` – `req.body` is the employee **object** made by the form |
| Read | `Employee.find()` |
| Update | `Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| Delete | `Employee.findByIdAndDelete(req.params.id)` |

---

## 5. The task APIs

### Task 3 – Add promotion eligibility dynamically: `PUT /api/promotion`
```js
for (const employee of employees) {
  if (employee.rating > 3.8) {
    employee.promotionEligible = true;      // this property did not exist before
  } else {
    employee.promotionEligible = false;
  }
  await employee.save();                    // store the new property in MongoDB
}
```
In JavaScript we can add a new property to an object at any time, just by giving it a value.

### Task 4 – Employee report: `GET /api/report`
```js
totalRating = totalRating + employee.rating;
if (employee.promotionEligible === true) {
  eligible = eligible + 1;
} else if (employee.promotionEligible === false) {
  notEligible = notEligible + 1;
}
```
`notEvaluated` = employees that do not have the property yet. `toFixed(1)` keeps one digit after the point.
```json
{ "total": 4, "eligible": 3, "notEligible": 1, "notEvaluated": 0, "averageRating": "4.3" }
```

### Task 5 – Iterate through object properties: `GET /api/properties/:id`
```js
const employeeObject = employee.toObject();
for (const key in employeeObject) {                                // key = "_id", "employeeId", "name", ...
  properties.push({ key: key, value: employeeObject[key] });       // employeeObject[key] = its value
}
```
`findById()` gives a *Mongoose document* with many hidden helper properties. `toObject()` gives a plain
object with **only our data**, so `for...in` shows only our properties.
Before Task 3: **9 properties**. After Task 3: **10** (`promotionEligible` is the new one).

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, employee updated or deleted, report sent |
| 201 | Created | employee saved |
| 500 | Server error | empty box (`required`), MongoDB stopped, wrong id |
