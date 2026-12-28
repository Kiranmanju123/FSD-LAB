# FSD Lab – Program 8
## Restaurant Management System

**Scenario:** A restaurant chain plans to modernize its operations by managing menu items digitally.
The application should allow staff to add new dishes, update prices, remove unavailable items, and display
the latest menu.

First we build simple **CRUD** (Create, Read, Update, Delete) for **dishes**. Then we show the **updated menu**.

| # | Task | Where in the code | On the page |
|---|------|-------------------|-------------|
| 1 | Design MongoDB schema | `backend/db/schema.js` – `dishSchema` | – (backend) |
| 2 | Perform CRUD operations | the 4 APIs of `/api/dishes` | the **form** and the **table** |
| 3 | Build Express APIs | `backend/server.js` + `backend/api.js` | the list of the 5 APIs |
| 4 | Display updated menu data | `GET /api/menu` | **Today's Menu** card |

---

## 1. Folder structure (the same in all the programs)

```
pgm-08-restaurant-management-system/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Dish schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs: CRUD first, then the menu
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
| the APIs | [backend/README.md](backend/README.md) |
| what to write in the record book | [RECORD.md](RECORD.md) |

## 2. How the parts talk to each other

```
 Browser                  Backend                     Database
 ──────────               ─────────────────           ──────────────────
 index.html               server.js + api.js          MongoDB
 script.js  ──fetch()──>  Express API  ──Dish───────> restaurant.dishes
            <──JSON─────               <────────────  (1 document per dish)
```

## 3. APIs

| | Method | URL | What it does |
|-|--------|-----|--------------|
| **CRUD** | `POST` | `/api/dishes` | add a new dish |
| | `GET` | `/api/dishes` | get all dishes |
| | `PUT` | `/api/dishes/:id` | update a dish (for example its price) |
| | `DELETE` | `/api/dishes/:id` | remove a dish |
| **Task 4** | `GET` | `/api/menu` | the updated menu: only available dishes, latest change first |

## 4. Database – one collection

Database `restaurant`, collection `dishes`, one document per dish:
```js
{ name: "Masala Dosa",
  category: "Main Course",      // Starter / Main Course / Dessert / Drinks
  price: 80,                    // at least 1
  available: true,              // true = on the menu,  false = not available now
  createdAt: ..., updatedAt: ... }
```
The collection starts **empty**. Students add dishes from the page.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-08-restaurant-management-system` folder.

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
Connected to MongoDB -> mongodb://127.0.0.1:27017/restaurant
Server is running. Open http://localhost:5008 in your browser
```

**Step 4 – open http://localhost:5008 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

1. **Create** – add these 4 dishes:

   | Dish Name | Category | Price | Available |
   |-----------|----------|-------|-----------|
   | Veg Soup | Starter | 90 | Yes |
   | Masala Dosa | Main Course | 80 | Yes |
   | Gulab Jamun | Dessert | 60 | Yes |
   | Mango Juice | Drinks | 70 | **No** |

2. **Read + Task 4** – the table shows **4** dishes, but **Today's Menu** shows only **3**: Mango Juice is not available.
3. **Task 1 (the schema rules)** – click **Save Dish** with an empty form → red error *Path `name` is required* ...
   Type the price `-5` → red error *... is less than minimum allowed value (1)*.
4. **Update a price** – **Edit** Masala Dosa → price `95` → **Update Dish**.
   In Today's Menu the new price is shown, and Masala Dosa moves to the **top** (it was changed last).
5. **Update available** – **Edit** Mango Juice → Available **Yes** → it **appears** on the menu.
   **Edit** Veg Soup → Available **No** → it **disappears** from the menu, but it is still in the table.
6. **Delete** – click **Delete** on Gulab Jamun → **OK** → it is gone from the table **and** from the menu.
7. **Task 3** – in the API list on the page, click `/api/dishes` and `/api/menu` to see the JSON.

**Not available or Delete?** *Available = No* is for today only (the dish can come back). *Delete* is for ever.

See the data in MongoDB: `mongosh` → `use restaurant` → `db.dishes.find()`

The APIs can also be tested in **Postman**, the same way as in Program 7. Example for `POST http://localhost:5008/api/dishes`:
```json
{ "name": "Filter Coffee", "category": "Drinks", "price": 30 }
```
(`available` is not sent, so the schema puts `true`.)

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5008` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| `Dish validation failed: ... is required` | a form box was left empty | fill all the boxes |
| A dish is in the table but not on the menu | its Available is **No** | **Edit** → Available **Yes** |

## 8. Viva questions

1. What is a schema? What is the difference between a schema and a model?
2. What do `required`, `enum`, `min` and `default` mean in the schema?
3. Which data types are used in `dishSchema`? (String, Number, Boolean, Date)
4. What does CRUD stand for? Which HTTP method is used for each?
5. What is the difference between `Dish.find()` and `Dish.find({ available: true })`?
6. What does `sort({ updatedAt: -1 })` do? What would `1` do?
7. Who changes `updatedAt`? (Mongoose, because of `{ timestamps: true }`)
8. How does the page show the new menu after every change? (`refreshPage()` calls `loadMenu()`)
