# Lab Record – Program 9: Smart Library Management Portal

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Smart Library Management Portal**

A college library intends to replace its manual record system with a digital platform. Librarians should be
able to manage books, search records instantly, and update availability status.

**Tasks:** 1. Create book management module. 2. Add and search books. 3. Update records.
4. Delete records. 5. Display inventory status.

---

## 2. Database Design

**Database:** `library`   **Collection:** `books`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `title` | String | required |
| `author` | String | required |
| `category` | String | required |
| `status` | String | default "Available", enum: Available / Issued |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD, 1, 2 | POST | `/api/books` | add a book |
| CRUD, 1 | GET | `/api/books` | get all books |
| CRUD, 1, 3 | PUT | `/api/books/:id` | update a book (e.g. its status) |
| CRUD, 1, 4 | DELETE | `/api/books/:id` | delete a book |
| 2 | GET | `/api/search/:text` | search by title, author or category |
| 5 | GET | `/api/inventory` | number of total, available and issued books |

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +-------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB           |
 | script.js  | <------- | Express (port 5009)  | <------- | library.books     |
 +------------+   JSON   +----------------------+          +-------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|               SMART LIBRARY MANAGEMENT PORTAL                |
+--------------------------------------------------------------+
| Add Book [CRUD][Task 1][Task 2][Task 3]                      |
|     Title [      ]  Author [      ]  Category [      ]       |
|     Status [Available v]   (Save Book)                       |
| All Books [CRUD][Task 1][Task 4]                             |
|     # | Title | Author | Category | Status | Edit | Delete   |
| Search Books [Task 2]     Search [ java      ]               |
|     Title | Author | Category | Status                       |
| Inventory Status [Task 5]                                    |
|     [ 4 Total ]   [ 3 Available ]   [ 1 Issued ]             |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/library";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    category: { type: String, required: true },
    status: { type: String, default: "Available", enum: ["Available", "Issued"] }
  },
  { timestamps: true }
);

const Book = mongoose.model("Book", bookSchema);

module.exports = { connectDB, Book };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5009;`

### 6c. `backend/api.js`
```js
const express = require("express");
const { Book } = require("./db/schema");

const router = express.Router();

router.post("/api/books", async function (req, res) {
  try {
    const book = await Book.create(req.body);
    res.status(201).json({ message: `Book "${book.title}" added`, book: book });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/books", async function (req, res) {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/books/:id", async function (req, res) {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Book updated", book: book });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/books/:id", async function (req, res) {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "Book deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/search/:text", async function (req, res) {
  try {
    const text = req.params.text.toLowerCase();
    const books = await Book.find();

    const result = [];
    for (const book of books) {
      const details = `${book.title} ${book.author} ${book.category}`.toLowerCase();
      if (details.includes(text)) {
        result.push(book);
      }
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/inventory", async function (req, res) {
  try {
    const available = await Book.countDocuments({ status: "Available" });
    const issued = await Book.countDocuments({ status: "Issued" });

    res.json({
      total: available + issued,
      available: available,
      issued: issued
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
```

---

## 7. Output (left page)

| Input | Output |
|-------|--------|
| Task 2: add Learn JavaScript, Database Systems, Engineering Physics, Java Basics | Book "Learn JavaScript" added ... (4 books) |
| Task 2: search `java` | Learn JavaScript, Java Basics |
| Task 2: search `rao` | Database Systems |
| Task 3: Database Systems → status Issued | Book updated |
| Task 5: Inventory Status | Total 4, Available 3, Issued 1 |
| Task 4: delete Engineering Physics | Book deleted – Total 3, Available 2, Issued 1 |

---

## 8. Result

The Smart Library Management Portal was developed using Node.js, Express.js and MongoDB. CRUD operations were
done on books, and all five tasks were executed successfully.
