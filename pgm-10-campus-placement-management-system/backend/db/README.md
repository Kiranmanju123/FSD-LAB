# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. Two collections

```
Database:     placement
Collections:  companies   -> one document = one company
              students    -> one document = one student's registration for a company
```

**Why two?** A company and a student are two different things, with different fields.
In one collection, half of the fields would always be empty.

**How are they connected?** Every student document has the field `companyName`:
```
companies                                students
{ companyName: "Tech One", ... }  <----  { studentName: "Ravi Kumar",   companyName: "Tech One", ... }
                                  <----  { studentName: "Priya Sharma", companyName: "Tech One", ... }
```
We store only the **name** of the company, because it is simple. So use a different name for each company.
If a company is renamed or deleted, the students keep the old name.

---

## 2. How the documents look inside MongoDB

```js
// companies
{
  _id: ObjectId("6b2f1c9a..."),                       // MongoDB adds this id itself
  companyName: "Tech One",
  jobRole: "Developer",
  salary: 6,                                          // in LPA (lakhs per year)
  createdAt: ISODate("2026-12-29T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-29T10:30:00Z"),
  __v: 0                                              // version number, Mongoose adds it
}
```
```js
// students
{
  _id: ObjectId("6b2f1d04..."),
  studentName: "Ravi Kumar",
  registrationNumber: "CS101",
  branch: "CSE",
  companyName: "Tech One",                            // the company the student registered for
  status: "Applied",                                  // "Applied" by default
  createdAt: ISODate("2026-12-29T10:35:00Z"),
  updatedAt: ISODate("2026-12-29T10:35:00Z"),
  __v: 0
}
```

---

## 3. The fields

**companies**

| Field | Type | Rule | Example |
|-------|------|------|---------|
| `companyName` | String | required | `"Tech One"` |
| `jobRole` | String | required | `"Developer"` |
| `salary` | Number | required | `6` |

**students**

| Field | Type | Rule | Example |
|-------|------|------|---------|
| `studentName` | String | required | `"Ravi Kumar"` |
| `registrationNumber` | String | required | `"CS101"` |
| `branch` | String | required | `"CSE"` |
| `companyName` | String | required | `"Tech One"` |
| `status` | String | default `"Applied"`, enum | `Applied`, `Selected`, `Rejected` |

Both collections also have `createdAt` and `updatedAt` (automatic).

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/placement";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `placement` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const companySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    jobRole: { type: String, required: true },
    salary: { type: Number, required: true }
  },
  { timestamps: true }
);
```
```js
const studentSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    branch: { type: String, required: true },
    companyName: { type: String, required: true },
    status: { type: String, default: "Applied", enum: ["Applied", "Selected", "Rejected"] }
  },
  { timestamps: true }
);
```
A **schema** is the "shape" of one document. Two collections → two schemas.

| Word | Meaning | Example |
|------|---------|---------|
| `required: true` | this field must be given, or Mongoose will not save | no company chosen → error |
| `default: "Applied"` | if no value is given, Mongoose puts this one | a new student has only applied |
| `enum: [...]` | the field can only have **one of these values** | `"Maybe"` as status → error |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` | – |

```js
const Company = mongoose.model("Company", companySchema);
const Student = mongoose.model("Student", studentSchema);
```
Two schemas → two **models**. Collection names: `"Company"` → **`companies`**, `"Student"` → **`students`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `Company.create({...})`, `Student.create({...})` | save a new document | Create |
| `Company.find()`, `Student.find()` | get all documents | Read |
| `Student.find({ companyName: "..." })` | get only the students of one company | Task 4 |
| `Student.countDocuments({ ... })` | **how many** students match (a number) | Task 5 |
| `Company.findByIdAndUpdate(id, {...})`, `Student. ...` | change one document | Update, Task 4 |
| `Company.findByIdAndDelete(id)`, `Student. ...` | remove one document | Delete |

```js
module.exports = { connectDB, Company, Student };
```
Shares `connectDB` (used in `server.js`) and both models (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. Both collections start **empty**. Add the companies first, then the students.

## 6. See the data yourself

```bash
mongosh
```
```
use placement
db.companies.find()
db.students.find()
```
**Only the selected students:** `db.students.find({ status: "Selected" })`
**Remove all records:** `db.companies.deleteMany({})` and `db.students.deleteMany({})`
