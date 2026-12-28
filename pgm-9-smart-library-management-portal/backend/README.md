# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD + 2 tasks (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + Book schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (Book)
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
| 1 | Create (Task 2) | `POST` | `/api/books` | `{ title, author, category, status }` | `{ message, book }` |
| 2 | Read | `GET` | `/api/books` | – | array of books |
| 3 | Update (Task 3) | `PUT` | `/api/books/:id` | the fields to change | `{ message, book }` |
| 4 | Delete (Task 4) | `DELETE` | `/api/books/:id` | – | `{ message }` |
| 5 | Task 2 | `GET` | `/api/search/:text` | – | array of books that were found |
| 6 | Task 5 | `GET` | `/api/inventory` | – | `{ total, available, issued }` |

Open a `GET` API in the browser to see its JSON: http://localhost:5009/api/search/java

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 9 → `5009`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5009
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5009
```

---

## 3. api.js – all the APIs

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then tasks)
 ├── 2. imports              express, Book
 ├── 3. router               const router = express.Router();
 ├── 4. the 4 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task APIs        Task 2 (search), Task 5 (inventory)
 └── 6. export               module.exports = router;
```

### Every API has the same pattern
```js
router.get("/api/something", async function (req, res) {
  try {
    // 1. work with MongoDB (Book.find / create / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

**No extra checks:** the rules are in `db/schema.js` (`required`, `default`, `enum`). An empty box →
*Path ... is required.* → **500** with that message.

**Why are the task URLs not under `/api/books/...`?** `PUT` and `DELETE /api/books/:id` match **any**
word after `/api/books/`. Giving the tasks their own URLs keeps them apart.

---

## 4. The CRUD APIs (Tasks 1, 2, 3, 4)

| API | Code |
|-----|------|
| Create | `Book.create(req.body)` |
| Read | `Book.find()` |
| Update | `Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| Delete | `Book.findByIdAndDelete(req.params.id)` |

`new: true` = give back the book **after** the change. `runValidators: true` = check the schema rules on update too.

---

## 5. The task APIs

### Task 2 – Search books: `GET /api/search/java`
```js
const text = req.params.text.toLowerCase();       // "JAVA" → "java"
const books = await Book.find();

const result = [];
for (const book of books) {
  const details = `${book.title} ${book.author} ${book.category}`.toLowerCase();
  if (details.includes(text)) {                   // is "java" somewhere in the details?
    result.push(book);
  }
}
```
`details` is one long text, for example `"learn javascript anil kumar computer science"`.
So the same search finds a book by its title, its author **or** its category.
Both texts are changed to small letters, so `Java`, `java` and `JAVA` give the same result.

### Task 5 – Inventory status: `GET /api/inventory`
```js
const available = await Book.countDocuments({ status: "Available" });
const issued = await Book.countDocuments({ status: "Issued" });
```
`countDocuments({ ... })` = **how many** documents match (a number).
→ `{ "total": 4, "available": 3, "issued": 1 }`

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, search result sent, book updated or deleted |
| 201 | Created | book saved |
| 500 | Server error | empty box (`required`), wrong status (`enum`), MongoDB stopped, wrong id |
