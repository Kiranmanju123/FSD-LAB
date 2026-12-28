# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD + 4 tasks (the list of APIs is written at the top as a comment) |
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
| 3 | Update | `PUT` | `/api/products/:id` | the fields to change | `{ message, product }` |
| 4 | Delete | `DELETE` | `/api/products/:id` | – | `{ message }` |
| 5 | Task 1 | `GET` | `/api/welcome/:name` | – | `{ message }` |
| 6 | Task 2 | `POST` | `/api/total` | `{ items: [ { name, price, quantity } ] }` | `{ total }` |
| 7 | Task 3, 4 | `GET` | `/api/categories` | – | `{ categories, count }` |
| 8 | Task 5 | `GET` | `/api/search-category/:name` | – | `{ message, position }` |

Open a `GET` API in the browser to see its JSON: http://localhost:5001/api/categories

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 1 → `5001`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5001
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5001
```

---

## 3. api.js – all the APIs

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then tasks)
 ├── 2. imports              express, Product model
 ├── 3. router               const router = express.Router();
 ├── 4. the 4 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task APIs        Task 1, Task 2, Task 3 + 4, Task 5
 └── 6. export               module.exports = router;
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

| Where the data comes from | Example | Read it with |
|---------------------------|---------|--------------|
| request body (JSON) | `{ "name": "Apple", ... }` | `req.body` |
| route parameter | `/api/welcome/Ravi` | `req.params.name` |

**No extra checks:** the rules are in `db/schema.js` (`required`). An empty box →
*Path `name` is required.* → **500** with that message.

**Why are the task URLs not under `/api/products/...`?** `PUT` and `DELETE /api/products/:id` match
**any** word after `/api/products/`. Giving the tasks their own URLs keeps the CRUD APIs on top
and nothing gets mixed up.

---

## 4. The CRUD APIs

| API | Code |
|-----|------|
| Create | `Product.create(req.body)` |
| Read | `Product.find()` |
| Update | `Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| Delete | `Product.findByIdAndDelete(req.params.id)` |

`new: true` = give back the product **after** the change. `runValidators: true` = check the schema rules on update too.

---

## 5. The task APIs

### Task 1 – Welcome message: `GET /api/welcome/Ravi`
```js
const message = `Welcome ${req.params.name}! Happy shopping at Fresh Mart Supermarket.`;
```
A **template string** (`` `...${...}...` ``) puts the name inside the text.

### Task 2 – Total purchase amount: `POST /api/total`
```json
{ "items": [ { "name": "Apple", "price": 120, "quantity": 2 },
             { "name": "Milk",  "price": 30,  "quantity": 3 } ] }
```
```js
let total = 0;
for (const item of items) {
  total = total + item.price * item.quantity;     // 0 + 240 = 240, then 240 + 90 = 330
}
```
→ `{ "total": 330 }`

### Task 3 + 4 – Categories array: `GET /api/categories`
```js
const categories = [];
for (const product of products) {
  if (categories.includes(product.category) === false) {   // not in the array yet?
    categories.push(product.category);                      // then add it at the end
  }
}
```
→ `{ "categories": ["Fruits", "Dairy", "Bakery"], "count": 3 }`

The array is made **from the products** every time. So it changes by itself (Task 4):
a product with a new category → the category is **added**; the last product of a category deleted → it is **removed**.

### Task 5 – Search a category: `GET /api/search-category/Dairy`
```js
const index = categories.indexOf(req.params.name);   // "Dairy" → 1,  "Toys" → -1
if (index === -1) {
  res.status(404).json({ message: `Category "${req.params.name}" not found` });
} else {
  res.json({ message: `Category "${req.params.name}" is at position ${index + 1}`, position: index + 1 });
}
```
Arrays count from **0**, people count from **1**, so position = `index + 1`.

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, product updated or deleted, total sent |
| 201 | Created | product saved |
| 404 | Not found | category not in the array (Task 5) |
| 500 | Server error | empty box (`required`), MongoDB stopped, wrong id |
