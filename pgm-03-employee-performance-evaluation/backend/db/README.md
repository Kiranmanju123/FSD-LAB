# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    company
Collection:  employees
Documents:   one document = one employee
```

---

## 2. How one document looks inside MongoDB

**After saving (Tasks 1, 2)** – there is no `promotionEligible` yet:
```js
{
  _id: ObjectId("6b0c8d4e..."),                       // MongoDB adds this id itself
  employeeId: "EMP101",
  name: "Ravi Kumar",
  department: "Development",
  experience: 5,
  rating: 4.5,
  createdAt: ISODate("2026-12-03T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-03T10:30:00Z"),
  __v: 0                                              // version number, Mongoose adds it
}
```
**After "Evaluate Promotion" (Task 3)** – one new field at the end: `promotionEligible: true`

---

## 3. The fields

| Field | Type | Rule | Example | Task |
|-------|------|------|---------|------|
| `employeeId` | String | required | `"EMP101"` | 1, 2 |
| `name` | String | required | `"Ravi Kumar"` | 1, 2 |
| `department` | String | required | `"Development"` | 1, 2 |
| `experience` | Number | required | `5` (years) | 1, 2 |
| `rating` | Number | required | `4.5` (1 to 5) | 1, 2, 3, 4 |
| `promotionEligible` | Boolean | – (added later) | `true` / `false` | 3, 4, 5 |
| `createdAt` | Date | automatic | – | – |
| `updatedAt` | Date | automatic | – | – |

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/company";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `company` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    experience: { type: Number, required: true },
    rating: { type: Number, required: true },
    promotionEligible: Boolean
  },
  { timestamps: true }
);
```
The **schema** is the "shape" of one document.

| Word | Meaning |
|------|---------|
| `required: true` | this field must be given, or Mongoose will not save |
| `promotionEligible: Boolean` | **not** required, so a new employee is saved without it. Task 3 adds it later |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` |

```js
const Employee = mongoose.model("Employee", employeeSchema);
```
The **model** is what we use in the code. Collection name: `"Employee"` → small letters + plural → **`employees`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `Employee.create({...})` | save a new employee | Create (Tasks 1, 2) |
| `Employee.find()` | get all employees | Read, Tasks 3, 4 |
| `Employee.findById(id)` | get one employee | Task 5 |
| `employee.save()` | save the changes of one document | Task 3 |
| `employee.toObject()` | a plain JavaScript object | Task 5 |
| `Employee.findByIdAndUpdate(id, {...})` | change one employee | Update |
| `Employee.findByIdAndDelete(id)` | remove one employee | Delete |

```js
module.exports = { connectDB, Employee };
```
Shares `connectDB` (used in `server.js`) and `Employee` (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. The collection starts **empty**. Students add employees from the page.

## 6. See the data yourself

```bash
mongosh
```
```
use company
db.employees.find()
```
**Only the eligible ones:** `db.employees.find({ promotionEligible: true })`
**Remove all records:** `db.employees.deleteMany({})`
