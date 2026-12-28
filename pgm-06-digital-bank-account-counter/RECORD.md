# Lab Record – Program 6: Digital Bank Account Counter

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Digital Bank Account Counter**

A fintech company is developing a digital banking application that allows customers to view account balance,
perform deposits and withdrawals, and receive promotional bonuses.

**Tasks:** 1. Initialize account balance. 2. Deposit funds. 3. Withdraw funds.
4. Double balance using promotional feature. 5. Reset and fetch balance data.

---

## 2. Database Design

**Database:** `bank`   **Collection:** `accounts`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `accountNumber` | String | required |
| `holderName` | String | required |
| `balance` | Number | default 0 |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD, 1 | POST | `/api/accounts` | open an account with its opening balance |
| CRUD | GET | `/api/accounts` | get all accounts |
| CRUD | PUT | `/api/accounts/:id` | update an account |
| CRUD | DELETE | `/api/accounts/:id` | delete an account |
| 2 | PUT | `/api/deposit/:id` | balance = balance + amount |
| 3 | PUT | `/api/withdraw/:id` | balance = balance − amount (only if enough money) |
| 4 | PUT | `/api/double/:id` | balance = balance × 2 |
| 5 | PUT | `/api/reset/:id` | balance = 0 |
| 5 | GET | `/api/balance/:id` | fetch the balance |

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +-------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB           |
 | script.js  | <------- | Express (port 5006)  | <------- | bank.accounts     |
 +------------+   JSON   +----------------------+          +-------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|                DIGITAL BANK ACCOUNT COUNTER                  |
+--------------------------------------------------------------+
| Open an Account [CRUD][Task 1]  Account No [  ] Name [     ] |
|                 Opening Balance [    ] (Save Account)        |
| All Accounts [CRUD]  # | Account No | Name | Balance | E | x |
| Bank Counter [Task 2][Task 3][Task 4][Task 5]                |
|   Account [1001 - Ravi Kumar v]                              |
|   +------------------------------------------+               |
|   |          Balance   Rs. 1500              |               |
|   +------------------------------------------+               |
|   Amount [     ]                                             |
|   (Deposit) (Withdraw) (Double Balance) (Reset) (Fetch)      |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/bank";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const accountSchema = new mongoose.Schema(
  {
    accountNumber: { type: String, required: true },
    holderName: { type: String, required: true },
    balance: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Account = mongoose.model("Account", accountSchema);

module.exports = { connectDB, Account };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5006;`

### 6c. `backend/api.js`
```js
const express = require("express");
const { Account } = require("./db/schema");

const router = express.Router();

router.post("/api/accounts", async function (req, res) {
  try {
    const account = await Account.create(req.body);
    res.status(201).json({ message: `Account of "${account.holderName}" added`, account: account });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/accounts", async function (req, res) {
  try {
    const accounts = await Account.find();
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/accounts/:id", async function (req, res) {
  try {
    const account = await Account.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Account updated", account: account });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/accounts/:id", async function (req, res) {
  try {
    await Account.findByIdAndDelete(req.params.id);
    res.json({ message: "Account deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/deposit/:id", async function (req, res) {
  try {
    const amount = Number(req.body.amount);
    const account = await Account.findById(req.params.id);

    if (amount <= 0) {
      res.status(400).json({ message: "Amount must be more than 0" });
    } else {
      account.balance = account.balance + amount;
      await account.save();
      res.json({ message: `₹${amount} deposited`, balance: account.balance });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/withdraw/:id", async function (req, res) {
  try {
    const amount = Number(req.body.amount);
    const account = await Account.findById(req.params.id);

    if (amount <= 0) {
      res.status(400).json({ message: "Amount must be more than 0" });
    } else if (amount > account.balance) {
      res.status(400).json({ message: `Not enough balance. Balance is only ₹${account.balance}` });
    } else {
      account.balance = account.balance - amount;
      await account.save();
      res.json({ message: `₹${amount} withdrawn`, balance: account.balance });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/double/:id", async function (req, res) {
  try {
    const account = await Account.findById(req.params.id);
    account.balance = account.balance * 2;
    await account.save();
    res.json({ message: "Promotional bonus added. Balance doubled!", balance: account.balance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/reset/:id", async function (req, res) {
  try {
    const account = await Account.findById(req.params.id);
    account.balance = 0;
    await account.save();
    res.json({ message: "Balance reset to 0", balance: account.balance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/balance/:id", async function (req, res) {
  try {
    const account = await Account.findById(req.params.id);
    res.json({ message: `Balance of ${account.holderName}: ₹${account.balance}`, balance: account.balance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
```

---

## 7. Output (left page)

| Input | Output |
|-------|--------|
| Task 1: 1001, Ravi Kumar, 1000 / 1002, Priya Sharma, (empty) | Opening balance: ₹1000 / ₹0 |
| Task 2: deposit 500 | ₹500 deposited – balance ₹1500 |
| Task 3: withdraw 5000 / withdraw 200 | Not enough balance. Balance is only ₹1500 / balance ₹1300 |
| Task 4: Double Balance | Promotional bonus added. Balance doubled! – balance ₹2600 |
| Task 5: Fetch Balance / Reset | Balance of Ravi Kumar: ₹2600 / Balance reset to 0 |

---

## 8. Result

The Digital Bank Account Counter was developed using Node.js, Express.js and MongoDB. CRUD operations were
done on accounts, and all five tasks were executed successfully using simple if / else conditions.
