# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    employeeportal
Collection:  users
Documents:   one document = one registered user
```

---

## 2. How one document looks inside MongoDB

```js
{
  _id: ObjectId("6b2f1c9a..."),                       // MongoDB adds this id itself
  name: "Asha Rao",
  email: "asha@example.com",
  password: "9f2c81d4...",                            // the HASH, never the real password
  salt: "4be07a19...",                                // random text used to make the hash
  role: "admin",
  token: "c1f0a9e2-7b1d-...",                         // "" when the user is logged out
  createdAt: ISODate("2026-12-29T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-29T10:45:00Z"),
  __v: 0                                              // version number, Mongoose adds it
}
```

---

## 3. The fields

| Field | Type | Rule | Who fills it |
|-------|------|------|--------------|
| `name` | String | required | user (Register form) |
| `email` | String | required, unique, lowercase | user (Register form) |
| `password` | String | required | server: the **hash** of the password |
| `salt` | String | required | server: random text |
| `role` | String | default `"employee"`, enum: `employee`, `admin` | server; an admin can change it |
| `token` | String | default `""` | server: new at every login, empty after logout |
| `createdAt`, `updatedAt` | Date | automatic | Mongoose |

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/employeeportal";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `employeeportal` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    salt: { type: String, required: true },
    role: { type: String, default: "employee", enum: ["employee", "admin"] },
    token: { type: String, default: "" }
  },
  { timestamps: true }
);
```
The **schema** is the "shape" of one document.

| Word | Meaning | Example |
|------|---------|---------|
| `required: true` | this field must be given, or Mongoose will not save | – |
| `unique: true` | two users cannot have the same value | the same email two times → not saved |
| `lowercase: true` | Mongoose changes the text to small letters | `Asha@Example.com` → `asha@example.com` |
| `enum: [...]` | the field can only have **one of these values** | `"boss"` as role → error |
| `default: ...` | if no value is given, Mongoose puts this one | a new user is an `employee` |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` | – |

```js
const User = mongoose.model("User", userSchema);
```
The **model** is what we use in the code. Collection name: `"User"` → small letters + plural → **`users`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `User.create({...})` | save a new user | Register |
| `User.findOne({ email: ... })` | get the user with this email | Register, Login |
| `User.findOne({ token: ... })` | get the user with this token | the login check |
| `User.countDocuments()` | how many users are there? | Register (first user = admin) |
| `user.save()` | save the changes of one document | Login, Logout (token) |
| `User.find().select("name email role")` | get all users, only these fields | All Users |
| `User.findByIdAndUpdate(id, {...})` | change one user | change the role |
| `User.findByIdAndDelete(id)` | remove one user | delete a user |

```js
module.exports = { connectDB, User };
```
Shares `connectDB` (used in `server.js`) and `User` (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. The collection starts **empty**. The first user who registers becomes the **admin**.

## 6. See the data yourself

```bash
mongosh
```
```
use employeeportal
db.users.find()
```
**Only the admins:** `db.users.find({ role: "admin" })`
**Remove all users (start again):** `db.users.deleteMany({})`
