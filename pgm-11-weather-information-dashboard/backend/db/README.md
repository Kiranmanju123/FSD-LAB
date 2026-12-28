# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    weather
Collection:  cities
Documents:   one document = one city the tourist wants to visit
```

The **weather itself is not in MongoDB**. It changes all the time, so we ask the public weather API every time.

---

## 2. How one document looks inside MongoDB

```js
{
  _id: ObjectId("6b2f1c9a..."),                       // MongoDB adds this id itself
  name: "Mysuru",
  note: "Visit the palace",                           // can be empty
  createdAt: ISODate("2026-12-29T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-29T10:30:00Z"),         // changes every time we update
  __v: 0                                              // version number, Mongoose adds it
}
```

---

## 3. The fields

| Field | Type | Rule | Example |
|-------|------|------|---------|
| `name` | String | required | `"Mysuru"` |
| `note` | String | default `""` (empty) | `"Visit the palace"` |
| `createdAt` | Date | automatic | – |
| `updatedAt` | Date | automatic | – |

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/weather";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `weather` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const citySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    note: { type: String, default: "" }
  },
  { timestamps: true }
);
```
The **schema** is the "shape" of one document.

| Word | Meaning |
|------|---------|
| `required: true` | this field must be given, or Mongoose will not save |
| `default: ""` | if no note is given, Mongoose saves an empty text. A note is not needed |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` |

```js
const City = mongoose.model("City", citySchema);
```
The **model** is what we use in the code. Collection name: `"City"` → small letters + plural → **`cities`**
(Mongoose knows that the plural of *city* is *cities*).

| Function | What it does | Used in |
|----------|--------------|---------|
| `City.create({...})` | save a new city | Create |
| `City.find()` | get all cities | Read |
| `City.findByIdAndUpdate(id, {...})` | change one city | Update |
| `City.findByIdAndDelete(id)` | remove one city | Delete |

```js
module.exports = { connectDB, City };
```
Shares `connectDB` (used in `server.js`) and `City` (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. The collection starts **empty**. Students add cities from the page.

## 6. See the data yourself

```bash
mongosh
```
```
use weather
db.cities.find()
```
**Remove all records:** `db.cities.deleteMany({})`
