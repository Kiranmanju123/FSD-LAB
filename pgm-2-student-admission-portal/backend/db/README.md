# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    admission
Collection:  admissions
Documents:   one document = one student's admission
```

---

## 2. How one document looks inside MongoDB

```js
{
  _id: ObjectId("6b0c8d4e..."),                       // MongoDB adds this id itself
  studentName: "Ravi Kumar",
  registrationNumber: "12321",
  department: "Computer Science and Engineering",
  createdAt: ISODate("2026-12-03T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-03T10:30:00Z"),         // changes every time we update
  __v: 0                                              // version number, Mongoose adds it
}
```

---

## 3. The fields

| Field | Type | Rule | Example | Task |
|-------|------|------|---------|------|
| `studentName` | String | required | `"Ravi Kumar"` | 1, 2 |
| `registrationNumber` | String | required | `"12321"` | 1, 5 |
| `department` | String | required | `"Computer Science and Engineering"` | 1, 3, 4 |
| `createdAt` | Date | automatic | – | – |
| `updatedAt` | Date | automatic | – | – |

`registrationNumber` is a **String**, not a Number: it can have letters (`CS2002`), and we use string
functions (`split`, `reverse`, `join`) on it.

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/admission";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `admission` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const admissionSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    department: { type: String, required: true }
  },
  { timestamps: true }
);
```
The **schema** is the "shape" of one document.

| Word | Meaning |
|------|---------|
| `required: true` | this field must be given, or Mongoose will not save |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` |

```js
const Admission = mongoose.model("Admission", admissionSchema);
```
The **model** is what we use in the code. Collection name: `"Admission"` → small letters + plural → **`admissions`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `Admission.create({...})` | save a new admission | Create (Task 1) |
| `Admission.find()` | get all admissions | Read, Tasks 2, 3, 4, 5 |
| `admission.save()` | save the changes of one document | Task 4 |
| `Admission.findByIdAndUpdate(id, {...})` | change one admission | Update |
| `Admission.findByIdAndDelete(id)` | remove one admission | Delete |

```js
module.exports = { connectDB, Admission };
```
Shares `connectDB` (used in `server.js`) and `Admission` (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. The collection starts **empty**. Students add admissions from the page.

## 6. See the data yourself

```bash
mongosh
```
```
use admission
db.admissions.find()
```
**Remove all records:** `db.admissions.deleteMany({})`
