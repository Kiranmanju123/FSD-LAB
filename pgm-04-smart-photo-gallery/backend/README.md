# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD + 2 tasks (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + Photo schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (Photo model)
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
| 1 | Create | `POST` | `/api/photos` | `{ title, description, imageUrl }` | `{ message, photo }` |
| 2 | Read | `GET` | `/api/photos` | – | array of photos |
| 3 | Update | `PUT` | `/api/photos/:id` | the fields to change | `{ message, photo }` |
| 4 | Delete | `DELETE` | `/api/photos/:id` | – | `{ message }` |
| 5 | Task 2 | `PUT` | `/api/like/:id` | – | `{ message, photo }` |
| 6 | Task 5 | `PUT` | `/api/view/:id` | – | `{ photo }` |

Tasks 1, 3 and 4 (controls, hover, keyboard) are done in the browser, so they have no API.

Open the `GET` API in the browser to see its JSON: http://localhost:5004/api/photos

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 4 → `5004`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html (and frontend/images) at http://localhost:5004
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5004
```
`express.static` also sends the photos: `images/mountain.svg` → http://localhost:5004/images/mountain.svg

---

## 3. api.js – all the APIs

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then tasks)
 ├── 2. imports              express, Photo model
 ├── 3. router               const router = express.Router();
 ├── 4. the 4 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task APIs        Task 2 (like), Task 5 (view)
 └── 6. export               module.exports = router;
```

### Every API has the same pattern
```js
router.put("/api/something/:id", async function (req, res) {
  try {
    // 1. work with MongoDB (Photo.findById / save / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

**No extra checks:** the rules are in `db/schema.js` (`required`, `default`). An empty box →
*Path `title` is required.* → **500** with that message.

**Why are the task URLs not under `/api/photos/...`?** `PUT /api/photos/:id` matches **any** word after
`/api/photos/`. Giving the tasks their own URLs keeps them apart.

---

## 4. The CRUD APIs

| API | Code |
|-----|------|
| Create | `Photo.create(req.body)` – `likes` and `views` start at 0 (`default`) |
| Read | `Photo.find()` |
| Update | `Photo.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| Delete | `Photo.findByIdAndDelete(req.params.id)` |

---

## 5. The task APIs

### Task 2 – Click event "Like": `PUT /api/like/:id`
```js
const photo = await Photo.findById(req.params.id);
photo.likes = photo.likes + 1;
await photo.save();
```
→ `{ "message": "You liked \"City at Night\"", "photo": { ..., "likes": 1 } }`

### Task 5 – Update image information: `PUT /api/view/:id`
```js
const photo = await Photo.findById(req.params.id);
photo.views = photo.views + 1;
await photo.save();
```
The page calls this every time a photo is opened (click, Previous / Next, arrow keys), then loads
the photos again. So the **Image Information** box always shows the new values.

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, photo updated or deleted, like or view added |
| 201 | Created | photo saved |
| 500 | Server error | empty box (`required`), MongoDB stopped, wrong id |
