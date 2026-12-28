# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    grocery
Collection:  products
Documents:   one document = one product
```

---

## 2. How one document looks inside MongoDB

```js
{
  _id: ObjectId("6b0c8d4e..."),                       // MongoDB adds this id itself
  name: "Apple",
  category: "Fruits",
  price: 120,
  createdAt: ISODate("2026-12-03T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-03T10:30:00Z"),         // changes every time we update
  __v: 0                                              // version number, Mongoose adds it
}
```

---

## 3. The fields

| Field | Type | Rule | Example | Task |
|-------|------|------|---------|------|
| `name` | String | required | `"Apple"` | 2 |
| `category` | String | required | `"Fruits"` | 3, 4, 5 |
| `price` | Number | required | `120` | 2 |
| `createdAt` | Date | automatic | – | – |
| `updatedAt` | Date | automatic | – | – |

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/grocery";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `grocery` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true }
  },
  { timestamps: true }
);
```
The **schema** is the "shape" of one document.

| Word | Meaning |
|------|---------|
| `type: Number` | the price is a number. The form sends `"120"` (text) and Mongoose changes it to `120` |
| `required: true` | this field must be given, or Mongoose will not save |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` |

```js
const Product = mongoose.model("Product", productSchema);
```
The **model** is what we use in the code. Collection name: `"Product"` → small letters + plural → **`products`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `Product.create({...})` | save a new product | Create |
| `Product.find()` | get all products | Read, Task 3, Task 5 |
| `Product.findByIdAndUpdate(id, {...})` | change one product | Update |
| `Product.findByIdAndDelete(id)` | remove one product | Delete |

```js
module.exports = { connectDB, Product };
```
Shares `connectDB` (used in `server.js`) and `Product` (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. The collection starts **empty**. Students add products from the page.

## 6. See the data yourself

```bash
mongosh
```
```
use grocery
db.products.find()
```
**Only the fruits:** `db.products.find({ category: "Fruits" })`
**Remove all records:** `db.products.deleteMany({})`
