# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD + 1 for the menu (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + Dish schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (Dish model)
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
| 1 | Create | `POST` | `/api/dishes` | `{ name, category, price, available }` | `{ message, dish }` |
| 2 | Read | `GET` | `/api/dishes` | – | array of dishes |
| 3 | Update | `PUT` | `/api/dishes/:id` | the fields to change | `{ message, dish }` |
| 4 | Delete | `DELETE` | `/api/dishes/:id` | – | `{ message }` |
| 5 | Task 4 | `GET` | `/api/menu` | – | array of available dishes |

Open a `GET` API in the browser to see its JSON: http://localhost:5008/api/menu

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 8 → `5008`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5008
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5008
```

---

## 3. api.js – Build Express APIs (Task 3)

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then the menu)
 ├── 2. imports              express, Dish model
 ├── 3. router               const router = express.Router();
 ├── 4. the 4 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task API         Task 4: the updated menu
 └── 6. export               module.exports = router;
```

### Every API has the same pattern
```js
router.get("/api/something", async function (req, res) {
  try {
    // 1. work with MongoDB (Dish.find / create / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

| Where the data comes from | Example | Read it with |
|---------------------------|---------|--------------|
| request body (JSON) | `{ "name": "Masala Dosa", ... }` | `req.body` |
| route parameter | `/api/dishes/6b22e7e9...` | `req.params.id` |

**No extra checks:** the rules are in `db/schema.js` (`required`, `enum`, `min`, `default`). An empty box →
*Path `name` is required.* → **500** with that message.

---

## 4. The CRUD APIs (Task 2)

| The staff wants to... | API | Code |
|-----------------------|-----|------|
| add a new dish | Create | `Dish.create(req.body)` |
| see all dishes | Read | `Dish.find()` |
| update a price | Update | `Dish.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| remove a dish | Delete | `Dish.findByIdAndDelete(req.params.id)` |

`new: true` = give back the dish **after** the change. `runValidators: true` = check the schema rules on update too.

---

## 5. Display updated menu data (Task 4)

`GET /api/menu`
```js
const menu = await Dish.find({ available: true }).sort({ updatedAt: -1 });
```

| Part | Meaning |
|------|---------|
| `find({ available: true })` | only the dishes that are available now |
| `sort({ updatedAt: -1 })` | the dish that was changed **last** comes first (`-1` = newest first, `1` = oldest first) |

`updatedAt` is changed by Mongoose itself on every update, because the schema has `{ timestamps: true }`.

On the page, `refreshPage()` calls this API again after **every** add, update and delete.
That is why the menu always shows the latest data.

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, menu sent, dish updated or removed |
| 201 | Created | dish saved |
| 500 | Server error | empty box (`required`), price below 1 (`min`), wrong category (`enum`), MongoDB stopped, wrong id |
