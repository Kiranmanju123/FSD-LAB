# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    hospital
Collection:  issues
Documents:   one document = one issue (maintenance request)
```

---

## 2. How one document looks inside MongoDB

```js
{
  _id: ObjectId("6b0c8d4e..."),                       // MongoDB adds this id itself
  title: "ECG machine not printing",
  description: "The ECG machine in ICU stops after 2 pages",
  category: "Medical Equipment",
  priority: "High",
  status: "Open",                                     // "Open" by default
  createdAt: ISODate("2026-12-03T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-03T10:30:00Z"),         // changes every time we update
  __v: 0                                              // version number, Mongoose adds it
}
```

---

## 3. The fields

| Field | Type | Rule | Allowed values | Task |
|-------|------|------|----------------|------|
| `title` | String | required | any text | 2, 4, 5 |
| `description` | String | required | any text | 2 |
| `category` | String | required, enum | `Medical Equipment`, `Software Systems`, `Networking Devices` | 4 |
| `priority` | String | required, enum | `Low`, `Medium`, `High` | 4, 5 |
| `status` | String | default `"Open"`, enum | `Open`, `In Progress`, `Resolved` | 3, 5 |
| `createdAt` | Date | automatic | – | – |
| `updatedAt` | Date | automatic | – | – |

The 3 categories come from the question: *medical equipment, software systems, networking devices*.

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/hospital";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `hospital` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true, enum: ["Medical Equipment", "Software Systems", "Networking Devices"] },
    priority: { type: String, required: true, enum: ["Low", "Medium", "High"] },
    status: { type: String, default: "Open", enum: ["Open", "In Progress", "Resolved"] }
  },
  { timestamps: true }
);
```
The **schema** is the "shape" of one document.

| Word | Meaning | Example |
|------|---------|---------|
| `required: true` | this field must be given, or Mongoose will not save | empty title → error |
| `enum: [...]` | the field can only have **one of these values** | `"Furniture"` as category → error |
| `default: "Open"` | if no value is given, Mongoose puts this one | a new issue starts as `"Open"` |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` | – |

```js
const Issue = mongoose.model("Issue", issueSchema);
```
The **model** is what we use in the code. Collection name: `"Issue"` → small letters + plural → **`issues`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `Issue.create({...})` | save a new issue | Create |
| `Issue.find()` | get all issues | Read (Task 2) |
| `Issue.find({ category: "..." })` | get only the issues that match | Task 4, Task 5 |
| `Issue.countDocuments({ status: "..." })` | **how many** issues match (a number) | Task 3 |
| `Issue.findByIdAndUpdate(id, {...})` | change one issue | Update |
| `Issue.findByIdAndDelete(id)` | remove one issue | Delete |

```js
module.exports = { connectDB, Issue };
```
Shares `connectDB` (used in `server.js`) and `Issue` (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. The collection starts **empty**. Students add issues from the page.

## 6. See the data yourself

```bash
mongosh
```
```
use hospital
db.issues.find()
```
**Only the open issues:** `db.issues.find({ status: "Open" })`
**How many are resolved:** `db.issues.countDocuments({ status: "Resolved" })`
**Remove all records:** `db.issues.deleteMany({})`
