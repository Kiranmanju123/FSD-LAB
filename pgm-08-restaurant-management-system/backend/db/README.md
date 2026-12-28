# backend/db folder – the database part (Task 1: Design MongoDB schema)

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    restaurant
Collection:  dishes
Documents:   one document = one dish
```

---

## 2. How we design the schema

Read the scenario and ask: **what must we know about one dish?**

| The scenario says... | So we need the field | Type |
|----------------------|----------------------|------|
| "add new **dishes**" | `name`, `category` | String |
| "update **prices**" | `price` | Number |
| "remove **unavailable** items" | `available` | Boolean (`true` / `false`) |
| "display the **latest** menu" | `updatedAt` | Date (added by `timestamps`) |

---

## 3. How one document looks inside MongoDB

```js
{
  _id: ObjectId("6b22e7e9..."),                       // MongoDB adds this id itself
  name: "Masala Dosa",
  category: "Main Course",
  price: 80,
  available: true,                                    // true if nothing is sent
  createdAt: ISODate("2026-12-17T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-17T10:45:00Z"),         // changes every time we update
  __v: 0                                              // version number, Mongoose adds it
}
```

---

## 4. The fields

| Field | Type | Rule | Allowed values |
|-------|------|------|----------------|
| `name` | String | required | any text |
| `category` | String | required, enum | `Starter`, `Main Course`, `Dessert`, `Drinks` |
| `price` | Number | required, min 1 | 1 or more |
| `available` | Boolean | default `true` | `true`, `false` |
| `createdAt` | Date | automatic | – |
| `updatedAt` | Date | automatic | – |

---

## 5. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/restaurant";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `restaurant` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const dishSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true, enum: ["Starter", "Main Course", "Dessert", "Drinks"] },
    price: { type: Number, required: true, min: 1 },
    available: { type: Boolean, default: true }
  },
  { timestamps: true }
);
```
The **schema** is the "shape" of one document.

| Word | Meaning | Example |
|------|---------|---------|
| `required: true` | this field must be given, or Mongoose will not save | empty name → error |
| `enum: [...]` | the field can only have **one of these values** | `"Snacks"` as category → error |
| `min: 1` | the number must be 1 or more | price `-5` → error |
| `default: true` | if no value is given, Mongoose puts this one | a new dish is available |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` | – |

```js
const Dish = mongoose.model("Dish", dishSchema);
```
The **model** is what we use in the code. Collection name: `"Dish"` → small letters + plural → **`dishes`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `Dish.create({...})` | save a new dish | Create |
| `Dish.find()` | get all dishes | Read |
| `Dish.find({ available: true })` | get only the available dishes | Task 4 |
| `Dish.findByIdAndUpdate(id, {...})` | change one dish | Update |
| `Dish.findByIdAndDelete(id)` | remove one dish | Delete |

```js
module.exports = { connectDB, Dish };
```
Shares `connectDB` (used in `server.js`) and `Dish` (used in `api.js`).

---

## 6. Starting data

There is **no** starting data. The collection starts **empty**. Students add dishes from the page.

## 7. See the data yourself

```bash
mongosh
```
```
use restaurant
db.dishes.find()
```
**Only the available dishes:** `db.dishes.find({ available: true })`
**Remove all records:** `db.dishes.deleteMany({})`
