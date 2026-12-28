# FSD Lab – Program 9
## Smart Library Management Portal

**Scenario:** A college library intends to replace its manual record system with a digital platform.
Librarians should be able to manage books, search records instantly, and update availability status.

First we build simple **CRUD** (Create, Read, Update, Delete) for **books**. Then we add the **tasks**.

| # | Task | API | On the page |
|---|------|-----|-------------|
| 1 | Create book management module | the 4 APIs of `/api/books` | the **form** and the **table** |
| 2 | Add and search books | `POST /api/books`, `GET /api/search/:text` | the form + **Search Books** card |
| 3 | Update records | `PUT /api/books/:id` | **Edit** button → **Update Book** |
| 4 | Delete records | `DELETE /api/books/:id` | **Delete** button |
| 5 | Display inventory status | `GET /api/inventory` | **Inventory Status** card |

---

## 1. Folder structure (the same in all the programs)

```
pgm-09-smart-library-management-portal/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Book schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs (the list of APIs is at the top)
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── index.html         -> the page (form, table, search, inventory)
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
 script.js  ──fetch()──>  Express API  ──Mongoose───> library.books
            <──JSON─────               <────────────  (1 document per book)
```

## 3. APIs

| | Method | URL | What it does |
|-|--------|-----|--------------|
| **CRUD** | `POST` | `/api/books` | add a book (Task 2) |
| | `GET` | `/api/books` | get all books |
| | `PUT` | `/api/books/:id` | update a book (Task 3) |
| | `DELETE` | `/api/books/:id` | delete a book (Task 4) |
| **Tasks** | `GET` | `/api/search/:text` | search by title, author or category (Task 2) |
| | `GET` | `/api/inventory` | how many books are Available and Issued (Task 5) |

## 4. Database – one collection

Database `library`, collection `books`, one document per book:
```js
{ title: "Learn JavaScript", author: "Anil Kumar", category: "Computer Science",
  status: "Available",          // Available / Issued  (a new book is Available)
  createdAt: ..., updatedAt: ... }
```
The collection starts **empty**. Students add books from the page.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-09-smart-library-management-portal` folder.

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
Connected to MongoDB -> mongodb://127.0.0.1:27017/library
Server is running. Open http://localhost:5009 in your browser
```

**Step 4 – open http://localhost:5009 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

**First the CRUD** (Task 1)

1. **Create** (Task 2) – add these 4 books (leave Status as *Available*):

   | Title | Author | Category |
   |-------|--------|----------|
   | Learn JavaScript | Anil Kumar | Computer Science |
   | Database Systems | Raghu Rao | Computer Science |
   | Engineering Physics | Meera Nair | Physics |
   | Java Basics | Suma Hegde | Computer Science |

2. Click **Save Book** with an empty form → red error from the schema (*Path `title` is required* ...).
3. **Read** – the table shows the 4 books. **Inventory Status** shows Total **4**, Available **4**, Issued **0**.
4. **Update** (Task 3) – a student takes a book: **Edit** *Database Systems* → Status **Issued** → **Update Book**.

**Then the tasks**

5. **Task 2, search** – type `java` slowly. The result changes after every letter → *Learn JavaScript* and *Java Basics*.
   Type `rao` → *Database Systems* (found by its author). Type `zzz` → *No book found*.
6. **Task 5** – after step 4 the Inventory Status shows Total **4**, Available **3**, Issued **1**.
7. **Task 4** – **Delete** *Engineering Physics* → **OK** → Total **3**, Available **2**, Issued **1**.

See the data in MongoDB: `mongosh` → `use library` → `db.books.find()`

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5009` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| `Book validation failed: ... is required` | a form box was left empty | fill all the boxes |

## 8. Viva questions

1. What does CRUD stand for? Which HTTP method is used for each?
2. How does the search work? What do `toLowerCase()` and `includes()` do?
3. Why do we change both the search text and the book details to small letters?
4. What is the `oninput` event? How is it different from `onclick`?
5. What does `countDocuments({ status: "Issued" })` return?
6. What do `enum` and `default` mean in the schema?
7. Why does a new book have the status Available, even if we do not send it?
8. What is the difference between `req.params` and `req.body`?
