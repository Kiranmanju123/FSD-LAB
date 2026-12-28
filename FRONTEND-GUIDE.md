# Frontend Guide – How the Page Talks to the API

**Reference program:** Program 6 – Digital Bank Account Counter (`pgm-06-digital-bank-account-counter`)

All 6 programs use **the same frontend pattern**. If you understand this one, you can read the other five.

> The code here is copied from the real files. In the HTML, things that are only for looks
> (CSS classes, the yellow task labels, hint text, `<div class="form-row">`) are left out, so the
> important parts are easy to see: the `id`s, the `onclick`s and the empty boxes that JavaScript fills.

---

## 0. The big picture

```
 Button click  →  JS function  →  fetch()  →  API (Express)  →  MongoDB
                                                                  │
 Page updated  ←  JS function  ←  JSON reply  ←───────────────────┘
```

The frontend has only 2 files:

| File                    | Job                                                                         |
| ----------------------- | --------------------------------------------------------------------------- |
| `frontend/index.html` | **what you see** – the form, the table, the buttons                  |
| `frontend/script.js`  | **what happens** – reads the form, calls the APIs, shows the results |

---

## 1. The page has 3 parts (the same in all 6 programs)

```
+--------------------------------------------------+
|  1. FORM     – fill and Save          (Create)   |
|               Edit fills it again     (Update)   |
+--------------------------------------------------+
|  2. TABLE    – all records            (Read)     |
|               Edit / Delete per row   (Delete)   |
+--------------------------------------------------+
|  3. ACTION BUTTONS – one for each task           |
|               (Deposit, Withdraw, ...)           |
+--------------------------------------------------+
```

---

## 2. Four small things to know first

**a) `id` – how JavaScript finds a box on the page**

```html
<input type="text" id="holderName">
```

```js
document.getElementById("holderName").value          // read what the user typed
document.getElementById("holderName").value = "";    // empty the box
document.getElementById("balanceText").textContent = "₹ 500";   // change a text
document.getElementById("accountRows").innerHTML = rows;        // put HTML inside
```

**b) `onclick` – which function a button runs**

```html
<button onclick="deposit()">Deposit</button>
```

**c) The script is loaded at the END of `<body>`** – so all the HTML exists before the script runs.

```html
  <script src="script.js"></script>
</body>
```

**d) Two values at the top of `script.js`**

```js
const API_URL = "http://localhost:5006/api";      // where the backend is
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";
```

**And one helper used everywhere – green or red message:**

```js
function showMessage(elementId, text, isError) {
  const box = document.getElementById(elementId);
  box.textContent = text;
  if (isError) {
    box.className = "message error";      // red
  } else {
    box.className = "message success";    // green
  }
}
```

---

## 3. THE PATTERN – remember this one function

Every function that calls the backend, in all 6 programs, looks like this:

```js
async function something() {
  try {
    const response = await fetch(`${API_URL}/...`, { method: "...", ... });  // 1. call the API
    const data = await response.json();                                      // 2. read the JSON
    if (!response.ok) {
      showMessage("box", data.message, true);                                // 3a. error → red
      return;
    }
    showMessage("box", data.message, false);                                 // 3b. success → green
    refreshPage();                                                           //     reload the page data
  } catch (error) {
    showMessage("box", SERVER_DOWN, true);                                   // server not running
  }
}
```

| Word                    | Meaning                                                    |
| ----------------------- | ---------------------------------------------------------- |
| `async` / `await`   | wait for the server's answer before going to the next line |
| `fetch(url, options)` | send a request to the API                                  |
| `response.json()`     | turn the reply into a JavaScript object                    |
| `response.ok`         | `true` for 200 / 201, `false` for 400 / 500            |
| `catch`               | runs when the server cannot be reached at all              |

The **success part (3b)** is one of two kinds:

| Kind                                 | Functions                                                                        | On success                           |
| ------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------ |
| **Load** (read data)           | `loadAccounts()`                                                               | build rows and put them in the table |
| **Do something** (change data) | `createAccount()`, `updateAccount()`, `deleteAccount()`, `deposit()` ... | green message + `refreshPage()`    |

```js
function refreshPage() {
  loadAccounts();        // load the table again, so it shows what is in MongoDB now
}
```

---

## 4. READ – GET → show the table

### HTML – an empty table body with an `id`

```html
<h2>All Accounts (<span id="accountCount">0</span>)</h2>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Account Number</th>
      <th>Holder Name</th>
      <th>Balance (₹)</th>
      <th>Actions</th>
    </tr>
  </thead>
  <tbody id="accountRows"></tbody>     <!-- script.js fills this -->
</table>

<div id="listMessage"></div>
```

### JavaScript – `loadAccounts()`

```js
let accounts = [];     // all accounts – the Edit button uses this later

async function loadAccounts() {
  try {
    const response = await fetch(`${API_URL}/accounts`);   // GET is the default method
    const data = await response.json();                    // an ARRAY of accounts

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    accounts = data;

    // Build one table row (<tr>) for each account
    let rows = "";
    data.forEach(function (account, index) {
      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${account.accountNumber}</td>
          <td>${account.holderName}</td>
          <td>${account.balance}</td>
          <td>
            <button class="edit" onclick="editAccount('${account._id}')">Edit</button>
            <button class="delete" onclick="deleteAccount('${account._id}')">Delete</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="5">No accounts yet. Open one using the form above.</td></tr>`;
    }

    document.getElementById("accountRows").innerHTML = rows;          // put the rows in the table
    document.getElementById("accountCount").textContent = data.length;

    // ... (the real file also fills the Bank Counter dropdown here – see Section 8)
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}
```

**Explain:**

- `data` is an array like `[ { _id: "6b0c...", accountNumber: "1001", holderName: "Ravi Kumar", balance: 1000 }, ... ]`
- `forEach` → one `<tr>` for each account. The backtick text `` `...${...}...` `` puts the values inside the HTML.
- Every row gets its own **Edit** and **Delete** buttons with that account's `_id`.
- `innerHTML = rows` puts all the rows into `<tbody id="accountRows">`.

### Flow

```
Page opens → refreshPage() → loadAccounts() → GET /api/accounts → JSON array → rows in the table
```

The last line of `script.js` starts it:

```js
refreshPage();
```

---

## 5. CREATE – fill the form → POST

### HTML – the form

```html
<h2 id="formTitle">Open an Account</h2>

<label for="accountNumber">Account Number</label>
<input type="text" id="accountNumber" placeholder="e.g. 1001">

<label for="holderName">Holder Name</label>
<input type="text" id="holderName" placeholder="e.g. Ravi Kumar">

<label for="balance">Opening Balance (₹)</label>
<input type="number" id="balance" placeholder="e.g. 1000">

<!-- One button for both Save and Update -->
<button id="saveButton" onclick="saveAccount()">Save Account</button>
<!-- Cancel is hidden until we start editing -->
<button id="cancelButton" onclick="cancelEdit()" style="display: none;">Cancel</button>

<div id="formMessage"></div>
```

### JavaScript – one button, two jobs

```js
let editingId = null;    // null = we are ADDING,  an id = we are EDITING that account

function saveAccount() {
  if (editingId === null) {
    createAccount();     // Save
  } else {
    updateAccount();     // Update (Section 6)
  }
}
```

### JavaScript – `createAccount()` (POST)

```js
async function createAccount() {
  // Read what the user typed in the form, into one object
  const account = {
    accountNumber: document.getElementById("accountNumber").value,
    holderName: document.getElementById("holderName").value
  };
  // Send the balance only if something is typed (empty -> the schema default 0 is used)
  const balance = document.getElementById("balance").value;
  if (balance !== "") {
    account.balance = balance;
  }

  try {
    const response = await fetch(`${API_URL}/accounts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },   // tell the server we are sending JSON
      body: JSON.stringify(account)                      // convert the JS object into JSON text
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("formMessage", data.message, true);    // e.g. "Path `holderName` is required"
      return;
    }

    showMessage("formMessage", `${data.message}. Opening balance: ₹${data.account.balance}`, false);
    clearForm();
    refreshPage();                                       // the new account appears in the table
  } catch (error) {
    showMessage("formMessage", SERVER_DOWN, true);
  }
}
```

**Explain it in 2 parts:**

1. **Read the form** – each box goes into one property of the object `account`:
   `{ accountNumber: "1001", holderName: "Ravi Kumar", balance: "1000" }`
   (If the balance box is empty, we do not send `balance`, so the schema's `default: 0` is used.)
2. **Send the object** – the same pattern as always:
   - `method: "POST"` → it goes to `router.post("/api/accounts")` in `api.js`.
   - `body: JSON.stringify(account)` → the object as JSON text. It arrives in the backend as `req.body`.
   - `headers` → without it the server cannot read the body.
   - After saving: empty the form, load the table again.

In the other programs the first part is even simpler – just the boxes, no `if`:

```js
// Program 1 – createProduct()
const product = {
  name: document.getElementById("name").value,
  category: document.getElementById("category").value,
  price: document.getElementById("price").value
};
```

### JavaScript – `clearForm()` – empty the boxes after saving

```js
function clearForm() {
  document.getElementById("accountNumber").value = "";
  document.getElementById("holderName").value = "";
  document.getElementById("balance").value = "";
}
```

### Flow

```
Fill form → Save → saveAccount() → createAccount() → read the boxes into "account"
          → POST /api/accounts (body: account)
          → MongoDB saves it → JSON { message, account } → green message → refreshPage() → new row
```

---

## 6. UPDATE – Edit → form → PUT

### HTML – the Edit button (made inside `loadAccounts()`, one per row)

```html
<button class="edit" onclick="editAccount('6b0c8d4e...')">Edit</button>
```

### JavaScript – `editAccount(id)` – fill the form (no API call)

```js
function editAccount(id) {
  // find() gives the account in our array whose _id is this id
  const account = accounts.find(function (item) {
    return item._id === id;
  });

  // Put its values in the form
  document.getElementById("accountNumber").value = account.accountNumber;
  document.getElementById("holderName").value = account.holderName;
  document.getElementById("balance").value = account.balance;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit Account";
  document.getElementById("saveButton").textContent = "Update Account";
  document.getElementById("cancelButton").style.display = "inline-block";

  window.scrollTo(0, 0);   // scroll up to the form
}
```

### JavaScript – `updateAccount()` (PUT)

```js
async function updateAccount() {
  // Read what the user typed in the form, into one object (the same as in createAccount)
  const account = {
    accountNumber: document.getElementById("accountNumber").value,
    holderName: document.getElementById("holderName").value
  };
  const balance = document.getElementById("balance").value;
  if (balance !== "") {
    account.balance = balance;
  }

  try {
    const response = await fetch(`${API_URL}/accounts/${editingId}`, {   // the id is in the URL
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(account)
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("formMessage", data.message, true);
      return;
    }

    cancelEdit();                                      // back to "add mode"
    showMessage("formMessage", data.message, false);
    refreshPage();
  } catch (error) {
    showMessage("formMessage", SERVER_DOWN, true);
  }
}
```

### JavaScript – `cancelEdit()` – back to "add mode"

```js
function cancelEdit() {
  editingId = null;
  clearForm();
  document.getElementById("formTitle").textContent = "Open an Account";
  document.getElementById("saveButton").textContent = "Save Account";
  document.getElementById("cancelButton").style.display = "none";
}
```

### Flow

```
Edit → editAccount(id) → form filled, button says "Update Account"     (no API yet)
Update → saveAccount() → editingId is not null → updateAccount()
       → read the boxes into "account" → PUT /api/accounts/:id (body: account)
       → JSON → cancelEdit() → green message → refreshPage()
```

---

## 7. DELETE – Delete button → DELETE

### HTML – the Delete button (made inside `loadAccounts()`, one per row)

```html
<button class="delete" onclick="deleteAccount('6b0c8d4e...')">Delete</button>
```

### JavaScript – `deleteAccount(id)`

```js
async function deleteAccount(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this account?")) {
    return;                                  // Cancel → do nothing
  }

  try {
    const response = await fetch(`${API_URL}/accounts/${id}`, { method: "DELETE" });   // no body
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);
    if (editingId === id) {
      cancelEdit();                          // it was open in the form → reset the form
    }
    refreshPage();                           // the row disappears
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}
```

### Flow

```
Delete → confirm() OK → deleteAccount(id) → DELETE /api/accounts/:id → JSON → green message → refreshPage()
```

---

## 8. ACTION BUTTONS – the tasks (Bank Counter)

### HTML

```html
<h2>Bank Counter</h2>

<label for="counterAccount">Account</label>
<select id="counterAccount" onchange="fetchBalance()"></select>   <!-- options are made by loadAccounts() -->

<div>Balance <b id="balanceText">₹ 0</b></div>

<label for="amount">Amount (₹)</label>
<input type="number" id="amount" placeholder="e.g. 500">

<button onclick="deposit()">Deposit</button>               <!-- Task 2 -->
<button onclick="withdraw()">Withdraw</button>             <!-- Task 3 -->
<button onclick="doubleBalance()">Double Balance</button>  <!-- Task 4 -->
<button onclick="resetBalance()">Reset</button>            <!-- Task 5 -->
<button onclick="fetchBalance()">Fetch Balance</button>    <!-- Task 5 -->

<div id="counterMessage"></div>
```

### JavaScript – two small helpers

```js
// The id of the account chosen in the dropdown ("" if there are no accounts)
function chosenAccountId() {
  return document.getElementById("counterAccount").value;
}

// Show a balance in the big box
function showBalance(balance) {
  document.getElementById("balanceText").textContent = `₹ ${balance}`;
}
```

The dropdown options are made in `loadAccounts()`, in the same loop as the table rows:

```js
options += `<option value="${account._id}">${account.accountNumber} – ${account.holderName}</option>`;
```

### JavaScript – `deposit()` (Task 2) – the same pattern again

```js
async function deposit() {
  if (chosenAccountId() === "") {
    showMessage("counterMessage", "Open an account first", true);
    return;
  }

  // Read the amount the user typed
  const amount = document.getElementById("amount").value;

  try {
    const response = await fetch(`${API_URL}/deposit/${chosenAccountId()}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amount })
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("counterMessage", data.message, true);    // e.g. "Amount must be more than 0"
      return;
    }

    showMessage("counterMessage", data.message, false);     // "₹500 deposited"
    showBalance(data.balance);                              // the big box shows the new balance
    refreshPage();                                          // the table shows it too
  } catch (error) {
    showMessage("counterMessage", SERVER_DOWN, true);
  }
}
```

### Flow

```
Choose account, type 500 → Deposit → deposit() → PUT /api/deposit/:id (body: { amount: "500" })
     → backend: balance = balance + 500 → JSON { message, balance } → green message + new balance
```

### The other buttons – only the URL (and the body) change

| Button         | Function            | `fetch`                 | Body           |
| -------------- | ------------------- | ------------------------- | -------------- |
| Deposit        | `deposit()`       | `PUT /api/deposit/:id`  | `{ amount }` |
| Withdraw       | `withdraw()`      | `PUT /api/withdraw/:id` | `{ amount }` |
| Double Balance | `doubleBalance()` | `PUT /api/double/:id`   | –             |
| Reset          | `resetBalance()`  | `PUT /api/reset/:id`    | –             |
| Fetch Balance  | `fetchBalance()`  | `GET /api/balance/:id`  | –             |

For a button with no body, the `fetch` is shorter:

```js
const response = await fetch(`${API_URL}/double/${chosenAccountId()}`, { method: "PUT" });   // Double
```

```js
const response = await fetch(`${API_URL}/balance/${chosenAccountId()}`);                     // Fetch (GET)
```

---

## 9. The 4 kinds of `fetch` – at a glance

| CRUD   | Method | `fetch` code                                                           | Body?                              |
| ------ | ------ | ------------------------------------------------------------------------ | ---------------------------------- |
| Read   | GET    | ``fetch(`${API_URL}/accounts`)``                                         | no                                 |
| Create | POST   | ``fetch(`${API_URL}/accounts`, { method: "POST", headers, body })``      | yes – `JSON.stringify(account)` |
| Update | PUT    | ``fetch(`${API_URL}/accounts/${id}`, { method: "PUT", headers, body })`` | yes – `JSON.stringify(account)` |
| Delete | DELETE | ``fetch(`${API_URL}/accounts/${id}`, { method: "DELETE" })``             | no                                 |

`headers` is always `{ "Content-Type": "application/json" }`.
When there is a body, we **first read the boxes into an object**, then send `JSON.stringify(thatObject)`.

---

## 10. Apply it to all 6 programs – only the names change

### CRUD functions

|              | Program 1                            | Program 2                                | Program 3                              | Program 4                        | Program 5                        | Program 6                            |
| ------------ | ------------------------------------ | ---------------------------------------- | -------------------------------------- | -------------------------------- | -------------------------------- | ------------------------------------ |
| GET → table | `loadProducts`                     | `loadAdmissions`                       | `loadEmployees`                      | `loadPhotos`                   | `loadIssues`                   | `loadAccounts`                     |
| POST         | `createProduct`                    | `createAdmission`                      | `createEmployee`                     | `createPhoto`                  | `createIssue`                  | `createAccount`                    |
| Edit → PUT  | `editProduct` → `updateProduct` | `editAdmission` → `updateAdmission` | `editEmployee` → `updateEmployee` | `editPhoto` → `updatePhoto` | `editIssue` → `updateIssue` | `editAccount` → `updateAccount` |
| DELETE       | `deleteProduct`                    | `deleteAdmission`                      | `deleteEmployee`                     | `deletePhoto`                  | `deleteIssue`                  | `deleteAccount`                    |

Every program also has: `API_URL`, `showMessage()`, `clearForm()`, `refreshPage()`,
`editingId`, `saveX()`, `cancelEdit()`.

In every program, `createX()` and `updateX()` start the same way: **read the form boxes into one
object** (`product`, `admission`, `employee`, `photo`, `issue`, `account`), then send it with
`body: JSON.stringify(thatObject)`.

### Task functions

| Program     | Task → function → API                                                                                                                                                                                                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Grocery   | T1 `showWelcome()` → GET `/api/welcome/:name` · T2 `calculateTotal()` → POST `/api/total` · T3, T4 `loadCategories()` → GET `/api/categories` · T5 `searchCategory()` → GET `/api/search-category/:name`                                                                   |
| 2 Admission | T1 `createAdmission()` → POST `/api/admissions` · T2 `loadNameLength()` → GET `/api/name-length` · T3 `loadDepartmentCode()` → GET `/api/department-code` · T4 `replaceDepartment()` → PUT `/api/replace-department` · T5 `loadPalindrome()` → GET `/api/palindrome` |
| 3 Employee  | T1, T2 `createEmployee()` → POST `/api/employees` · T3 `evaluatePromotion()` → PUT `/api/promotion` · T4 `loadReport()` → GET `/api/report` · T5 `showProperties(id)` → GET `/api/properties/:id`                                                                          |
| 4 Gallery   | T1 `previousPhoto()` / `nextPhoto()` (no API) · T2 `likePhoto()` → PUT `/api/like/:id` · T3 `hoverPhoto()` / `hoverOut()` (no API) · T4 `keydown` listener (no API) · T5 `openPhoto()` → PUT `/api/view/:id`                                                              |
| 5 Hospital  | T1 `StatusBadge()`, `IssueRow()`, `IssueItem()` (no API) · T2 `loadIssues()` → GET `/api/issues` · T3 `loadStatusCount()` → GET `/api/status-count` · T4 `loadOrganized()` → GET `/api/organize` · T5 `loadStatusList()` → GET `/api/status/:status`                |
| 6 Bank      | T1 `createAccount()` → POST `/api/accounts` · T2 `deposit()` · T3 `withdraw()` · T4 `doubleBalance()` · T5 `resetBalance()`, `fetchBalance()`                                                                                                                                  |

**How to find any task in any program:** click the button → look at its `onclick` in `index.html`
→ find that function in `script.js` (Ctrl + F) → find its URL in `backend/api.js`.

---

## 11. Show it live in class

1. Run Program 6: `cd pgm-06-digital-bank-account-counter/backend` → `npm start` → open http://localhost:5006
2. Press **F12 → Network**. Every click shows the request (GET / POST / PUT / DELETE) and its JSON reply.
3. **Empty form → Save** → red *"Path `accountNumber` is required"* → the schema rule, sent by the API, shown by `showMessage()`.
4. **Stop the server (Ctrl + C) → click any button** → red *"Cannot connect to the server"* → that is the `catch` block.

---

## 12. Quick questions for the students

1. Which line in `index.html` tells the browser to run `deposit()`?
2. Why is `fetch` used with `await`?
3. What is the difference between the `fetch` for GET and for POST?
4. In `createAccount()`, where does the object `account` come from, and where does
   `JSON.stringify(account)` arrive in the backend? (the form boxes → `req.body`)
5. How does one button do both Save and Update? (`editingId`)
6. Why do we call `refreshPage()` after every change?
7. What does the page show when `response.ok` is `false`?
