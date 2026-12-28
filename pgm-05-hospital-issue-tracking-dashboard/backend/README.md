# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD + 3 tasks (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + Issue schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (Issue model)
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
| 1 | Create | `POST` | `/api/issues` | `{ title, description, category, priority, status }` | `{ message, issue }` |
| 2 | Read (Task 2) | `GET` | `/api/issues` | – | array of issues |
| 3 | Update | `PUT` | `/api/issues/:id` | the fields to change | `{ message, issue }` |
| 4 | Delete | `DELETE` | `/api/issues/:id` | – | `{ message }` |
| 5 | Task 3 | `GET` | `/api/status-count` | – | `{ total, open, inProgress, resolved }` |
| 6 | Task 4 | `GET` | `/api/organize` | – | `{ medicalEquipment, softwareSystems, networkingDevices }` |
| 7 | Task 5 | `GET` | `/api/status/:status` | – | array of issues with that status |

Task 1 (components) is done in the browser, so it has no API.

Open a `GET` API in the browser to see its JSON: http://localhost:5005/api/organize

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 5 → `5005`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5005
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5005
```

---

## 3. api.js – all the APIs

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then tasks)
 ├── 2. imports              express, Issue model
 ├── 3. router               const router = express.Router();
 ├── 4. the 4 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task APIs        Task 3, Task 4, Task 5
 └── 6. export               module.exports = router;
```

### Every API has the same pattern
```js
router.get("/api/something", async function (req, res) {
  try {
    // 1. work with MongoDB (Issue.find / create / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

**No extra checks:** the rules are in `db/schema.js` (`required`, `enum`, `default`):
an empty box → *Path `title` is required.*; a value not in the list → *`Furniture` is not a valid enum value*;
no status sent → Mongoose puts `"Open"`.

**Why are the task URLs not under `/api/issues/...`?** `PUT` and `DELETE /api/issues/:id` match **any**
word after `/api/issues/`. Giving the tasks their own URLs keeps them apart.

---

## 4. The CRUD APIs

| API | Code |
|-----|------|
| Create | `Issue.create(req.body)` |
| Read (Task 2) | `Issue.find()` |
| Update | `Issue.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| Delete | `Issue.findByIdAndDelete(req.params.id)` |

---

## 5. The task APIs

### Task 3 – Show issue status: `GET /api/status-count`
```js
const open = await Issue.countDocuments({ status: "Open" });
const inProgress = await Issue.countDocuments({ status: "In Progress" });
const resolved = await Issue.countDocuments({ status: "Resolved" });
```
`countDocuments({ ... })` = **how many** documents match (a number).
→ `{ "total": 4, "open": 2, "inProgress": 1, "resolved": 1 }`

### Task 4 – Organize issue data: `GET /api/organize`
```js
const medicalEquipment = await Issue.find({ category: "Medical Equipment" });
const softwareSystems = await Issue.find({ category: "Software Systems" });
const networkingDevices = await Issue.find({ category: "Networking Devices" });
```
We send **one object with 3 arrays**, one array for each category.

### Task 5 – Data for the dynamic list: `GET /api/status/In%20Progress`
```js
const issues = await Issue.find({ status: req.params.status });
```
The page calls this every time the user chooses a status, and builds the list again.
(`%20` is a space in a URL – the page makes it with `encodeURIComponent("In Progress")`.)

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, issue updated or deleted, counts sent |
| 201 | Created | issue saved |
| 500 | Server error | empty box (`required`), value not in the list (`enum`), MongoDB stopped, wrong id |
