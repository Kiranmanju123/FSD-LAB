# FSD Lab – Program 6

## Digital Bank Account Counter

**Scenario:** A fintech company is developing a digital banking application that allows customers to view
account balance, perform deposits and withdrawals, and receive promotional bonuses.

First we build simple **CRUD** (Create, Read, Update, Delete) for **accounts**. Then we add the **tasks**.

| # | Task                                     | API                                              | On the page                                                   |
| - | ---------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------- |
| 1 | Initialize account balance               | `POST /api/accounts`                           | **Open an Account** form: opening balance (empty = ₹0) |
| 2 | Deposit funds                            | `PUT /api/deposit/:id`                         | **Bank Counter**: Deposit button                        |
| 3 | Withdraw funds                           | `PUT /api/withdraw/:id`                        | **Bank Counter**: Withdraw button                       |
| 4 | Double balance using promotional feature | `PUT /api/double/:id`                          | **Bank Counter**: Double Balance button                 |
| 5 | Reset and fetch balance data             | `PUT /api/reset/:id`, `GET /api/balance/:id` | **Bank Counter**: Reset and Fetch Balance buttons       |

---

## 1. Folder structure (the same in all the programs)

```
pgm-06-digital-bank-account-counter/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Account schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs: CRUD first, then the tasks
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── index.html         -> the page (form, table, bank counter)
│   └── script.js          -> calls the APIs using fetch()
├── .gitignore             -> tells Git not to upload node_modules
├── RECORD.md              -> what to write in the lab record
└── README.md              -> this file
```

| Want to understand...                          | Read                                        |
| ---------------------------------------------- | ------------------------------------------- |
| the database (schema, fields, sample document) | [backend/db/README.md](backend/db/README.md) |
| the APIs                                       | [backend/README.md](backend/README.md)       |
| what to write in the record book               | [RECORD.md](RECORD.md)                       |

## 2. How the parts talk to each other

```
 Browser                  Backend                     Database
 ──────────               ─────────────────           ──────────────────
 index.html               server.js + api.js          MongoDB
 script.js  ──fetch()──>  Express API  ──Account────> bank.accounts
            <──JSON─────               <────────────  (1 document per account)
```

## 3. APIs

|                 | Method     | URL                   | What it does                                              |
| --------------- | ---------- | --------------------- | --------------------------------------------------------- |
| **CRUD**  | `POST`   | `/api/accounts`     | open an account with its opening balance (Task 1)         |
|                 | `GET`    | `/api/accounts`     | get all accounts                                          |
|                 | `PUT`    | `/api/accounts/:id` | update an account                                         |
|                 | `DELETE` | `/api/accounts/:id` | delete an account                                         |
| **Tasks** | `PUT`    | `/api/deposit/:id`  | balance + amount (Task 2)                                 |
|                 | `PUT`    | `/api/withdraw/:id` | balance − amount, only if there is enough money (Task 3) |
|                 | `PUT`    | `/api/double/:id`   | balance × 2 (Task 4)                                     |
|                 | `PUT`    | `/api/reset/:id`    | balance = 0 (Task 5)                                      |
|                 | `GET`    | `/api/balance/:id`  | fetch the balance (Task 5)                                |

## 4. Database – one collection

Database `bank`, collection `accounts`, one document per account:

```js
{ accountNumber: "1001", holderName: "Ravi Kumar", balance: 1000, createdAt: ..., updatedAt: ... }
```

The collection starts **empty**. Students open accounts from the page.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-06-digital-bank-account-counter` folder.

**Step 1 – go into the backend folder**

```bash
cd backend
```

**Step 2 – install the packages** (only the first time; this creates `backend/node_modules`)

```bash
npm install --registry=https://registry.npmjs.org/
```

**Step 3 – start the server**

```bash
npm start
```

You should see:

```
Connected to MongoDB -> mongodb://127.0.0.1:27017/bank
Server is running. Open http://localhost:5006 in your browser
```

**Step 4 – open http://localhost:5006 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

**First the CRUD**

1. **Create** (Task 1) – open 2 accounts:

   | Account Number | Holder Name  | Opening Balance |
   | -------------- | ------------ | --------------- |
   | 1001           | Ravi Kumar   | 1000            |
   | 1002           | Priya Sharma | (leave empty)   |

   Priya's balance starts at **₹0** (the schema `default`).
2. Click **Save Account** with an empty form → red error from the schema (`Path accountNumber is required` ...).
3. **Read** – the table shows the 2 accounts.
4. **Update** – **Edit** Priya → holder name `Priya S` → **Update Account**.
5. **Delete** – click **Delete** on an account → **OK** → it is removed. (Add it back for the next steps.)

**Then the tasks** – in the **Bank Counter**, choose *1001 – Ravi Kumar* (balance ₹1000)

6. **Task 2** – amount `500` → **Deposit** → *₹500 deposited*, balance **₹1500**. Amount `0` → red *Amount must be more than 0*.
7. **Task 3** – amount `5000` → **Withdraw** → red *Not enough balance. Balance is only ₹1500*.
   Amount `200` → **Withdraw** → balance **₹1300**.
8. **Task 4** – **Double Balance** → *Promotional bonus added. Balance doubled!*, balance **₹2600**.
9. **Task 5** – **Fetch Balance** → *Balance of Ravi Kumar: ₹2600*. **Reset** → balance **₹0**.

See the data in MongoDB: `mongosh` → `use bank` → `db.accounts.find()`

## 7. Common errors

| What you see                                      | Why                                                              | Fix                                                                         |
| ------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running                                           | Start MongoDB, then `npm start` again                                     |
| `EADDRINUSE: address already in use :::5006`    | server already running in another terminal                       | close it (`Ctrl + C`)                                                     |
| Page shows *Cannot connect to the server*       | backend is not started                                           | `cd backend`, then `npm start`                                          |
| `Cannot find module 'express'`                  | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json`     | the terminal is not in the `backend` folder                    | `cd backend` first                                                        |
| `Account validation failed: ... is required`    | a form box was left empty                                        | fill Account Number and Holder Name                                         |

## 8. Viva questions

1. What does CRUD stand for? Which HTTP method is used for each?
2. What does `default: 0` do in the schema?
3. Why do we write `Number(req.body.amount)`? What happens to `1000 + "500"` without it?
4. Which `if` stops a withdrawal when there is not enough money?
5. Why is the order of the `if` / `else if` / `else` in withdraw important?
6. What is the difference between Reset (`PUT`) and Fetch Balance (`GET`)?
7. What does `account.save()` do?
8. What is the difference between `req.params` and `req.body`?
