# FSD Lab – Program 7
## E-Commerce Product API

**Scenario:** An online retail company wants to build a backend service to manage its product catalog.
The system should provide APIs for adding, updating, retrieving, and deleting products.

This program is mostly about the **backend**. The **CRUD** (Create, Read, Update, Delete) for **products** is
Task 2 itself. The page is a simple way to use the APIs.

| # | Task | Where in the code | How to see it |
|---|------|-------------------|---------------|
| 1 | Create Express server | `backend/server.js` | `npm start` → *Server is running* in the terminal |
| 2 | Implement CRUD APIs | `backend/api.js` – the 4 APIs | the **form** and the **table** |
| 3 | Validate requests | `backend/api.js` – the `if / else if` in `POST` and `PUT` | save an empty form → red error |
| 4 | Log API activity | `backend/api.js` – `router.use("/api", ...)` | one line in the **terminal** for every API call |
| 5 | Test APIs using JSON data | – | **Postman**, or the last card on the page |

---

## 1. Folder structure (the same in all the programs)

```
pgm-07-ecommerce-product-api/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Product schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> the log, then the 4 CRUD APIs with validation
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── index.html         -> the page (form, table, task cards)
│   └── script.js          -> calls the APIs using fetch()
├── .gitignore             -> tells Git not to upload node_modules
├── RECORD.md              -> what to write in the lab record
└── README.md              -> this file
```

| Want to understand... | Read |
|-----------------------|------|
| the database (schema, fields, sample document) | [backend/db/README.md](backend/db/README.md) |
| the APIs, the validation and the log | [backend/README.md](backend/README.md) |
| what to write in the record book | [RECORD.md](RECORD.md) |

## 2. How the parts talk to each other

```
 Browser (page)           Backend                     Database
 or Postman               ─────────────────           ──────────────────
 ──────────               server.js + api.js          MongoDB
 JSON data  ──────────>   1. print the log
                          2. check the data
                             wrong   → 400 error
                             correct → save   ──────> ecommerce.products
            <──JSON────   3. send the reply   <──────  (1 document per product)
```

## 3. APIs

| Method | URL | What it does | Checks the data? |
|--------|-----|--------------|------------------|
| `POST` | `/api/products` | add a product | **yes** |
| `GET` | `/api/products` | get all products | no – nothing is sent |
| `PUT` | `/api/products/:id` | update a product | **yes** |
| `DELETE` | `/api/products/:id` | delete a product | no – only the id is sent |

## 4. Database – one collection

Database `ecommerce`, collection `products`, one document per product:
```js
{ name: "Laptop", category: "Electronics", price: 50000, createdAt: ..., updatedAt: ... }
```
The collection starts **empty**. Students add products from the page or from Postman.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-07-ecommerce-product-api` folder.

**Step 1 – go into the backend folder**
```bash
cd backend
```

**Step 2 – install the packages** (only the first time; this creates `backend/node_modules`)
```bash
npm install --registry=https://registry.npmjs.org/
```

**Step 3 – start the server**
```bash
npm start
```
You should see:
```
Connected to MongoDB -> mongodb://127.0.0.1:27017/ecommerce
Server is running. Open http://localhost:5007 in your browser
```

**Step 4 – open http://localhost:5007 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

Keep the **terminal** visible next to the browser, so the students see the log (Task 4) all the time.

**On the page (Tasks 1 to 4)**

1. **Create** – add these 3 products:

   | Name | Category | Price |
   |------|----------|-------|
   | Laptop | Electronics | 50000 |
   | Mouse | Electronics | 250 |
   | Notebook | Stationery | 60 |

2. **Read** – the table shows the 3 products.
3. **Update** – **Edit** Mouse → price `300` → **Update Product**.
4. **Delete** – click **Delete** on Notebook → **OK** → it is removed.
5. **Task 3** – try wrong data. Nothing is saved:

   | Type in the form | Red error |
   |------------------|-----------|
   | everything empty | *Name is required* |
   | name only | *Category is required* |
   | name, category, price `0` | *Price must be a number more than 0* |

6. **Task 4** – look at the terminal. Every click made new lines:
   ```
   10:30:42 am  POST  /api/products
   10:30:42 am  GET  /api/products
   ```
   (After a save, the page loads the table again. That is why a `GET` follows the `POST`.)

**In Postman (Task 5)** – see the next section.

---

## 7. Task 5 – Test the APIs with Postman

"JSON data" is the product written as text. On the page, the form makes this text for us.
In Postman we type it ourselves, so we can test the API **without any page**.

**How to send a request**
1. Start the server (`npm start`) and open the Postman **desktop app**.
2. Choose the method (for example **POST**) and type the URL `http://localhost:5007/api/products`.
3. For POST and PUT: open **Body** → choose **raw** → choose **JSON** → paste the JSON data.
4. Click **Send**. Look at the **status** (for example `201 Created`) and the JSON reply.

**Test 1 – add a product:** `POST http://localhost:5007/api/products`
```json
{ "name": "Laptop", "category": "Electronics", "price": 50000 }
```
**Test 2 – name is missing:** `POST http://localhost:5007/api/products`
```json
{ "category": "Electronics", "price": 50000 }
```
**Test 3 – wrong price:** `POST http://localhost:5007/api/products`
```json
{ "name": "Laptop", "category": "Electronics", "price": -5 }
```
**Test 4 – get all products:** `GET http://localhost:5007/api/products` (no body). Copy one `_id` from the reply.

**Test 5 – update:** `PUT http://localhost:5007/api/products/PASTE_THE_ID_HERE` (send all 3 fields)
```json
{ "name": "Gaming Laptop", "category": "Electronics", "price": 75000 }
```
**Test 6 – delete:** `DELETE http://localhost:5007/api/products/PASTE_THE_ID_HERE` (no body)

**What to expect**

| Test | Status | Reply |
|------|--------|-------|
| 1. Add | 201 | `Product "Laptop" added` |
| 2. No name | 400 | `Name is required` |
| 3. Wrong price | 400 | `Price must be a number more than 0` |
| 4. Get all | 200 | the list of products |
| 5. Update | 200 | `Product updated` |
| 6. Delete | 200 | `Product deleted` |

**No Postman on the PC?** Use the last card on the page (**Test the APIs using JSON Data**). It does the same thing.

---

## 8. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5007` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| Postman: `SyntaxError ... JSON` (an HTML page) | the JSON is typed wrong | use double quotes `"`, and no comma after the last value |
| Postman: *Name is required*, but the name is there | **raw** is set to *Text*, not **JSON** | Body → raw → choose **JSON** |
| Postman: *Cast to ObjectId failed* | the id in the URL is wrong | copy the `_id` again from the GET reply |

## 9. Viva questions

1. What is an API? What is JSON?
2. What does CRUD stand for? Which HTTP method is used for each?
3. What is validation? Why do we check the data in the backend, and not only on the page?
4. Why do `GET` and `DELETE` not need validation here?
5. What do the status codes 200, 201, 400 and 500 mean?
6. What is middleware? What does `next()` do, and what happens without it?
7. Why is the log written **above** the APIs in `api.js`?
8. How can we test an API without a page?
