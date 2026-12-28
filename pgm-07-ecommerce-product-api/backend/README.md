# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | the Express server: setup + start (**Task 1**) |
| `api.js` | the log (**Task 4**), then the 4 CRUD APIs (**Task 2**) with validation (**Task 3**) |
| `db/schema.js` | MongoDB connection + Product schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (Product model)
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
| 1 | Create | `POST` | `/api/products` | `{ name, category, price }` | `{ message, product }` |
| 2 | Read | `GET` | `/api/products` | – | array of products |
| 3 | Update | `PUT` | `/api/products/:id` | `{ name, category, price }` (all 3) | `{ message, product }` |
| 4 | Delete | `DELETE` | `/api/products/:id` | – | `{ message }` |

Open the `GET` API in the browser to see its JSON: http://localhost:5007/api/products

---

## 2. server.js – the Express server (Task 1)

`server.js` is **the same in all the programs**. Only the port changes (Program 7 → `5007`).

```js
const app = express();        // create the Express server
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON data that is sent → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5007
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5007
```

---

## 3. api.js – what happens to every request

```
Request  →  log (Task 4)  →  the matching API  →  check the data (Task 3, only POST and PUT)
                                                     wrong   → 400 + error message
                                                     correct → save in MongoDB → 200 / 201
```

### Every API has the same pattern
```js
router.get("/api/something", async function (req, res) {
  try {
    // 1. work with MongoDB (Product.find / create / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

---

## 4. The CRUD APIs (Task 2)

| API | Code |
|-----|------|
| Create | `Product.create(req.body)` |
| Read | `Product.find()` |
| Update | `Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| Delete | `Product.findByIdAndDelete(req.params.id)` |

---

## 5. Validate requests (Task 3)

**Validate** = check the data **before** saving it. Only `POST` and `PUT` receive product data,
so only these two need it. `GET` sends nothing, and `DELETE` sends only an id.

The check is written directly inside both APIs:
```js
if (!req.body.name) {                                                     // no name?
  res.status(400).json({ message: "Name is required" });
} else if (!req.body.category) {                                          // no category?
  res.status(400).json({ message: "Category is required" });
} else if (!(req.body.price > 0)) {                                       // price is NOT more than 0?
  res.status(400).json({ message: "Price must be a number more than 0" });
} else {
  // everything is correct → save the product
}
```

| Part | Meaning |
|------|---------|
| `!` | **not**. `!req.body.name` = there is no name (missing or empty) |
| `!(req.body.price > 0)` | the price is **not** more than 0. This one check finds 0, `-5`, an empty price and text like `"abc"` |
| `400` | the status code for *wrong data was sent* |

Only **one** message is sent, for the first mistake that is found.

In the other programs only the schema checks the data (`required`). The schema still does that here too, but
our own check gives a **clear message** and the correct status code **400**.

---

## 6. Log API activity (Task 4)

```js
router.use("/api", function (req, res, next) {
  const time = new Date().toLocaleTimeString();
  console.log(`${time}  ${req.method}  ${req.originalUrl}`);
  next();
});
```
The terminal shows one line for every API call:
```
10:30:15 am  GET  /api/products
10:30:42 am  POST  /api/products
```

| Part | Meaning |
|------|---------|
| `router.use("/api", ...)` | run this function for **every** request that starts with `/api`. This is called **middleware** |
| `req.method` | `GET`, `POST`, `PUT` or `DELETE` |
| `req.originalUrl` | the address that was called |
| `next()` | go on to the real API. **Without it, the request stops here** and the page waits for ever |

It must be written **above** the APIs. Express reads the file from top to bottom, and an API that has
already sent its answer does not go on to the lines below it.

---

## 7. Test APIs using JSON data (Task 5)

The steps for **Postman**, with ready-made JSON data to copy, are in the [main README](../README.md), section 7.

---

## 8. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, product updated or deleted |
| 201 | Created | product saved |
| 400 | Wrong data was sent | no name, no category, price 0, JSON typed wrong |
| 500 | Server error | MongoDB stopped, wrong id |
