# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    library
Collection:  books
Documents:   one document = one book
```

---

## 2. How one document looks inside MongoDB

```js
{
  _id: ObjectId("6b2f1c9a..."),                       // MongoDB adds this id itself
  title: "Learn JavaScript",
  author: "Anil Kumar",
  category: "Computer Science",
  status: "Available",                                // "Available" by default
  createdAt: ISODate("2026-12-29T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-29T10:30:00Z"),         // changes every time we update
  __v: 0                                              // version number, Mongoose adds it
}
```

---

## 3. The fields

| Field | Type | Rule | Allowed values | Task |
|-------|------|------|----------------|------|
| `title` | String | required | any text | 2 |
| `author` | String | required | any text | 2 |
| `category` | String | required | any text | 2 |
| `status` | String | default `"Available"`, enum | `Available`, `Issued` | 3, 5 |
| `createdAt` | Date | automatic | – | – |
| `updatedAt` | Date | automatic | – | – |

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/library";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `library` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    category: { type: String, required: true },
    status: { type: String, default: "Available", enum: ["Available", "Issued"] }
  },
  { timestamps: true }
);
```
The **schema** is the "shape" of one document.

| Word | Meaning | Example |
|------|---------|---------|
| `required: true` | this field must be given, or Mongoose will not save | empty title → error |
| `default: "Available"` | if no value is given, Mongoose puts this one | a new book is Available |
| `enum: [...]` | the field can only have **one of these values** | `"Lost"` as status → error |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` | – |

```js
const Book = mongoose.model("Book", bookSchema);
```
The **model** is what we use in the code. Collection name: `"Book"` → small letters + plural → **`books`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `Book.create({...})` | save a new book | Create (Task 2) |
| `Book.find()` | get all books | Read, search (Task 2) |
| `Book.countDocuments({ status: "..." })` | **how many** books match (a number) | Task 5 |
| `Book.findByIdAndUpdate(id, {...})` | change one book | Update (Task 3) |
| `Book.findByIdAndDelete(id)` | remove one book | Delete (Task 4) |

```js
module.exports = { connectDB, Book };
```
Shares `connectDB` (used in `server.js`) and `Book` (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. The collection starts **empty**. Students add books from the page.

## 6. See the data yourself

```bash
mongosh
```
```
use library
db.books.find()
```
**Only the issued books:** `db.books.find({ status: "Issued" })`
**Remove all records:** `db.books.deleteMany({})`
