# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    bank
Collection:  accounts
Documents:   one document = one bank account
```

---

## 2. How one document looks inside MongoDB

```js
{
  _id: ObjectId("6b0c8d4e..."),                       // MongoDB adds this id itself
  accountNumber: "1001",
  holderName: "Ravi Kumar",
  balance: 1000,                                      // 0 if no opening balance is given
  createdAt: ISODate("2026-12-03T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-03T10:35:00Z"),         // changes after every deposit, withdraw ...
  __v: 0                                              // version number, Mongoose adds it
}
```

---

## 3. The fields

| Field | Type | Rule | Example | Task |
|-------|------|------|---------|------|
| `accountNumber` | String | required | `"1001"` | 1 |
| `holderName` | String | required | `"Ravi Kumar"` | 1, 5 |
| `balance` | Number | default `0` | `1000` | 1, 2, 3, 4, 5 |
| `createdAt` | Date | automatic | – | – |
| `updatedAt` | Date | automatic | – | – |

`accountNumber` is a **String**, not a Number: we never do maths with it, and it may start with 0.

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/bank";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `bank` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
const accountSchema = new mongoose.Schema(
  {
    accountNumber: { type: String, required: true },
    holderName: { type: String, required: true },
    balance: { type: Number, default: 0 }
  },
  { timestamps: true }
);
```
The **schema** is the "shape" of one document.

| Word | Meaning |
|------|---------|
| `required: true` | this field must be given, or Mongoose will not save |
| `default: 0` | if no balance is given, Mongoose puts 0 (Task 1: initialize the balance) |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` |

```js
const Account = mongoose.model("Account", accountSchema);
```
The **model** is what we use in the code. Collection name: `"Account"` → small letters + plural → **`accounts`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `Account.create({...})` | open a new account | Create (Task 1) |
| `Account.find()` | get all accounts | Read |
| `Account.findById(id)` | get one account | Tasks 2, 3, 4, 5 |
| `account.save()` | save the new balance | Tasks 2, 3, 4, 5 |
| `Account.findByIdAndUpdate(id, {...})` | change one account | Update |
| `Account.findByIdAndDelete(id)` | remove one account | Delete |

```js
module.exports = { connectDB, Account };
```
Shares `connectDB` (used in `server.js`) and `Account` (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. The collection starts **empty**. Students open accounts from the page.

## 6. See the data yourself

```bash
mongosh
```
```
use bank
db.accounts.find()
```
**Accounts with more than ₹1000:** `db.accounts.find({ balance: { $gt: 1000 } })`
**Remove all records:** `db.accounts.deleteMany({})`
