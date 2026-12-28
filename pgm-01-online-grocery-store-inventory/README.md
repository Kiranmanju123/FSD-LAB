# FSD Lab – Program 1
## Online Grocery Store Inventory Management

**Scenario:** Fresh Mart Supermarket wants to digitize its inventory system. The store manager needs a web
application that can display available product categories, calculate customer purchase totals, and
dynamically update inventory categories as products are added or discontinued.

First we build simple **CRUD** (Create, Read, Update, Delete) for **products**. Then we add the **tasks**.

| # | Task | API | On the page |
|---|------|-----|-------------|
| 1 | Display a welcome message for customers | `GET /api/welcome/:name` | **Welcome Message** card |
| 2 | Calculate total purchase amount | `POST /api/total` | **Calculate Total** card: quantity for each product |
| 3 | Manage product categories using arrays | `GET /api/categories` | **Product Categories (Array)** card |
| 4 | Add and remove categories dynamically | (CRUD + `GET /api/categories`) | same card: changes when products are added or deleted |
| 5 | Search for a category and display its position | `GET /api/search-category/:name` | **Search a Category** card |

---

## 1. Folder structure (the same in all the programs)

```
pgm-01-online-grocery-store-inventory/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Product schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs: CRUD first, then the tasks
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── index.html         -> the page (form, table, one card for each task)
│   └── script.js          -> calls the APIs using fetch()
├── .gitignore             -> tells Git not to upload node_modules
├── RECORD.md              -> what to write in the lab record
└── README.md              -> this file
```

| Want to understand... | Read |
|-----------------------|------|
| the database (schema, fields, sample document) | [backend/db/README.md](backend/db/README.md) |
| the APIs | [backend/README.md](backend/README.md) |
| what to write in the record book | [RECORD.md](RECORD.md) |

## 2. How the parts talk to each other

```
 Browser                  Backend                     Database
 ──────────               ─────────────────           ──────────────────
 index.html               server.js + api.js          MongoDB
 script.js  ──fetch()──>  Express API  ──Product────> grocery.products
            <──JSON─────               <────────────  (1 document per product)
```

## 3. APIs

| | Method | URL | What it does |
|-|--------|-----|--------------|
| **CRUD** | `POST` | `/api/products` | add a product |
| | `GET` | `/api/products` | get all products |
| | `PUT` | `/api/products/:id` | update a product |
| | `DELETE` | `/api/products/:id` | delete a product |
| **Tasks** | `GET` | `/api/welcome/:name` | welcome message (Task 1) |
| | `POST` | `/api/total` | total purchase amount (Task 2) |
| | `GET` | `/api/categories` | the categories array (Tasks 3, 4) |
| | `GET` | `/api/search-category/:name` | position of a category (Task 5) |

## 4. Database – one collection

Database `grocery`, collection `products`, one document per product:
```js
{ name: "Apple", category: "Fruits", price: 120, createdAt: ..., updatedAt: ... }
```
There is **no** categories collection. The categories array is made from the products every time
(Task 3), so it changes by itself when products are added or deleted (Task 4).

The collection starts **empty**. Students add products from the page.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-01-online-grocery-store-inventory` folder.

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
Connected to MongoDB -> mongodb://127.0.0.1:27017/grocery
Server is running. Open http://localhost:5001 in your browser
```

**Step 4 – open http://localhost:5001 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

**First the CRUD**

1. **Create** – add these 4 products:

   | Name | Category | Price |
   |------|----------|-------|
   | Apple | Fruits | 120 |
   | Milk | Dairy | 30 |
   | Bread | Bakery | 40 |
   | Banana | Fruits | 60 |

2. Click **Save Product** with an empty form → red error from the schema (`Path name is required` ...).
3. **Read** – the table shows the 4 products.
4. **Update** – **Edit** Bread → price `45` → **Update Product**.
5. **Delete** – click **Delete** on a product → **OK** → it is removed. (Add it back for the next steps.)

**Then the tasks**

6. **Task 1** – type `Ravi Kumar` → *Welcome Ravi Kumar! Happy shopping at Fresh Mart Supermarket.*
   Leave the name empty → *Welcome Customer! ...*
7. **Task 2** – Apple quantity `2`, Milk quantity `3` → **Calculate Total** → *Total purchase amount: ₹ 330*
   (2 × 120 + 3 × 30).
8. **Task 3** – the array is `["Fruits","Dairy","Bakery"]`, 3 categories (Banana does not add Fruits again).
9. **Task 4** – add `Tomato`, `Vegetables`, `25` → *Vegetables* is **added** at the end (4 categories).
   Delete Tomato → *Vegetables* is **removed** (3 categories).
10. **Task 5** – search `Dairy` → *Category "Dairy" is at position 2*. Search `Toys` → red *not found*.

See the data in MongoDB: `mongosh` → `use grocery` → `db.products.find()`

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5001` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| `Product validation failed: ... is required` | a form box was left empty | fill all the boxes |

## 8. Viva questions

1. What does CRUD stand for? Which HTTP method is used for each?
2. What is an array? How do we add an item to the end of an array? (`push`)
3. What does `includes()` return? Why do we check it before `push()`?
4. What does `indexOf()` return when the item is not in the array? (`-1`)
5. Why is the position `index + 1`?
6. How does the categories array change when we add or delete a product?
7. How does the `for...of` loop in `/api/total` calculate the total?
8. What is the difference between `req.params` and `req.body`?
