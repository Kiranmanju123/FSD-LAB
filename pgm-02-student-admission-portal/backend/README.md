# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD + 4 tasks (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + Admission schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (Admission model)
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
| 1 | Create (Task 1) | `POST` | `/api/admissions` | `{ studentName, registrationNumber, department }` | `{ message, admission }` |
| 2 | Read | `GET` | `/api/admissions` | – | array of admissions |
| 3 | Update | `PUT` | `/api/admissions/:id` | the fields to change | `{ message, admission }` |
| 4 | Delete | `DELETE` | `/api/admissions/:id` | – | `{ message }` |
| 5 | Task 2 | `GET` | `/api/name-length` | – | `[ { studentName, length } ]` |
| 6 | Task 3 | `GET` | `/api/department-code` | – | `[ { department, code } ]` |
| 7 | Task 4 | `PUT` | `/api/replace-department` | `{ oldName, newName }` | `{ message }` |
| 8 | Task 5 | `GET` | `/api/palindrome` | – | `[ { registrationNumber, reversed, status } ]` |

Open a `GET` API in the browser to see its JSON: http://localhost:5002/api/palindrome

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 2 → `5002`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5002
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5002
```

---

## 3. api.js – all the APIs

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then tasks)
 ├── 2. imports              express, Admission model
 ├── 3. router               const router = express.Router();
 ├── 4. the 4 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task APIs        Task 2, Task 3, Task 4, Task 5
 └── 6. export               module.exports = router;
```

### Every API has the same pattern
```js
router.get("/api/something", async function (req, res) {
  try {
    // 1. work with MongoDB (Admission.find / create / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

The task APIs 2, 3 and 5 all do the same thing: read **all** admissions, go through them with a
`for...of` loop, and put one small result object for each one into a `result` array.

**No extra checks:** the rules are in `db/schema.js` (`required`). An empty box →
*Path `studentName` is required.* → **500** with that message.

**Why are the task URLs not under `/api/admissions/...`?** `PUT` and `DELETE /api/admissions/:id`
match **any** word after `/api/admissions/`. Giving the tasks their own URLs keeps them apart.

---

## 4. The CRUD APIs

| API | Code |
|-----|------|
| Create (Task 1) | `Admission.create(req.body)` – the details the user typed in the form |
| Read | `Admission.find()` |
| Update | `Admission.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| Delete | `Admission.findByIdAndDelete(req.params.id)` |

---

## 5. The task APIs

### Task 2 – String length: `GET /api/name-length`
```js
result.push({ studentName: admission.studentName, length: admission.studentName.length });
```
`"Ravi Kumar".length` is **10** – the space is counted too.

### Task 3 – Department code: `GET /api/department-code`
```js
const words = admission.department.split(" ");   // ["Computer", "Science", "and", "Engineering"]
let code = "";
for (const word of words) {
  if (word !== "" && word !== "and" && word !== "of") {
    code = code + word[0].toUpperCase();          // C, then CS, then CSE
  }
}
```

### Task 4 – Replace department names: `PUT /api/replace-department`
```json
{ "oldName": "Engg", "newName": "Engineering" }
```
```js
if (admission.department.includes(oldName)) {                          // has "Engg"?
  admission.department = admission.department.replace(oldName, newName); // "Mechanical Engineering"
  await admission.save();
  count = count + 1;
}
```
Empty old or new name → **400** *Type both the old name and the new name*.

### Task 5 – Palindrome check: `GET /api/palindrome`
```js
const reversed = regNo.split("").reverse().join("");   // "12345" → ["1","2","3","4","5"] → reversed → "54321"
if (regNo === reversed) {
  status = "Valid";
} else {
  status = "Invalid";
}
```

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, admission updated or deleted, names replaced |
| 201 | Created | admission saved |
| 400 | Bad input | old or new name empty (Task 4) |
| 500 | Server error | empty box (`required`), MongoDB stopped, wrong id |
