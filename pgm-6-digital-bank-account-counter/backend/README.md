# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD + 5 tasks (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + Account schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (Account model)
```

**Run everything from inside this `backend` folder:**
```bash
cd backend
npm install --registry=https://registry.npmjs.org/
npm start
```

---

## 1. All APIs (at a glance)

| No | What | Method | URL | Send | Get back |
|----|------|--------|-----|------|----------|
| 1 | Create (Task 1) | `POST` | `/api/accounts` | `{ accountNumber, holderName, balance }` | `{ message, account }` |
| 2 | Read | `GET` | `/api/accounts` | – | array of accounts |
| 3 | Update | `PUT` | `/api/accounts/:id` | the fields to change | `{ message, account }` |
| 4 | Delete | `DELETE` | `/api/accounts/:id` | – | `{ message }` |
| 5 | Task 2 | `PUT` | `/api/deposit/:id` | `{ amount }` | `{ message, balance }` |
| 6 | Task 3 | `PUT` | `/api/withdraw/:id` | `{ amount }` | `{ message, balance }` |
| 7 | Task 4 | `PUT` | `/api/double/:id` | – | `{ message, balance }` |
| 8 | Task 5 | `PUT` | `/api/reset/:id` | – | `{ message, balance }` |
| 9 | Task 5 | `GET` | `/api/balance/:id` | – | `{ message, balance }` |

Open the `GET` API in the browser to see its JSON: http://localhost:5006/api/accounts

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 6 → `5006`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5006
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5006
```

---

## 3. api.js – all the APIs

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then tasks)
 ├── 2. imports              express, Account model
 ├── 3. router               const router = express.Router();
 ├── 4. the 4 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task APIs        deposit, withdraw, double, reset, balance
 └── 6. export               module.exports = router;
```

### Every API has the same pattern
```js
router.put("/api/something/:id", async function (req, res) {
  try {
    // 1. work with MongoDB (Account.findById / save / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

The task APIs all do the same 3 steps: **find** the account → **change** `account.balance` → **save**.

**No extra checks for CRUD:** the rules are in `db/schema.js` (`required`, `default`). An empty box →
*Path `accountNumber` is required.* → **500** with that message.

**Why are the task URLs not under `/api/accounts/...`?** `PUT /api/accounts/:id` matches **any** word after
`/api/accounts/`. Giving the tasks their own URLs keeps them apart.

---

## 4. The CRUD APIs

| API | Code |
|-----|------|
| Create (Task 1) | `Account.create(req.body)` – no balance sent → `0` (the schema `default`) |
| Read | `Account.find()` |
| Update | `Account.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| Delete | `Account.findByIdAndDelete(req.params.id)` |

---

## 5. The task APIs

The amount comes from the form as **text** (`"500"`). `Number("500")` turns it into the number `500`.
(Without it, `1000 + "500"` would give the text `"1000500"`!)

### Task 2 – Deposit: `PUT /api/deposit/:id`
```js
if (amount <= 0) {
  res.status(400).json({ message: "Amount must be more than 0" });
} else {
  account.balance = account.balance + amount;
  await account.save();
}
```

### Task 3 – Withdraw: `PUT /api/withdraw/:id`
```js
if (amount <= 0) {
  res.status(400).json({ message: "Amount must be more than 0" });
} else if (amount > account.balance) {
  res.status(400).json({ message: `Not enough balance. Balance is only ₹${account.balance}` });
} else {
  account.balance = account.balance - amount;
  await account.save();
}
```

### Task 4 – Double the balance: `PUT /api/double/:id`
```js
account.balance = account.balance * 2;
```

### Task 5 – Reset and fetch: `PUT /api/reset/:id` and `GET /api/balance/:id`
```js
account.balance = 0;                                   // reset
```
```js
res.json({ message: `Balance of ${account.holderName}: ₹${account.balance}`, balance: account.balance });   // fetch
```

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, deposit / withdraw / double / reset done, balance sent |
| 201 | Created | account opened |
| 400 | Bad input | amount 0 or less, not enough balance |
| 500 | Server error | empty box (`required`), MongoDB stopped, wrong id |
