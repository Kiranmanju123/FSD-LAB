// =====================================================================
//  frontend/script.js   –   Program 6: Digital Bank Account Counter
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   -------------------
//    loadAccounts()       Read        GET           /api/accounts
//    createAccount()      Create      POST          /api/accounts    (Task 1)
//    updateAccount()      Update      PUT           /api/accounts/:id
//    deleteAccount(id)    Delete      DELETE        /api/accounts/:id
//    deposit()            Task 2      PUT           /api/deposit/:id
//    withdraw()           Task 3      PUT           /api/withdraw/:id
//    doubleBalance()      Task 4      PUT           /api/double/:id
//    resetBalance()       Task 5      PUT           /api/reset/:id
//    fetchBalance()       Task 5      GET           /api/balance/:id
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5006)
const API_URL = "http://localhost:5006/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All accounts from the last loadAccounts() call. The Edit button uses it to fill the form.
let accounts = [];

// Are we ADDING a new account or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the account with this id
let editingId = null;

// ---------------------------------------------------------------------
// Helper: show a message in a box. Green for success, red for error.
// ---------------------------------------------------------------------
function showMessage(elementId, text, isError) {
  const box = document.getElementById(elementId);
  box.textContent = text;
  if (isError) {
    box.className = "message error";
  } else {
    box.className = "message success";
  }
}

// Helper: empty the form
function clearForm() {
  document.getElementById("accountNumber").value = "";
  document.getElementById("holderName").value = "";
  document.getElementById("balance").value = "";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadAccounts();
}

// Helper: the id of the account chosen in the Bank Counter ("" if there are no accounts)
function chosenAccountId() {
  return document.getElementById("counterAccount").value;
}

// Helper: show a balance in the big box
function showBalance(balance) {
  document.getElementById("balanceText").textContent = `₹ ${balance}`;
}

// =====================================================================
// READ: load all accounts, show them in the table and in the dropdown
// =====================================================================
async function loadAccounts() {
  try {
    const response = await fetch(`${API_URL}/accounts`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    accounts = data; // keep them for the Edit button

    // Build one table row (<tr>) and one dropdown <option> for each account
    let rows = "";
    let options = "";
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
      options += `<option value="${account._id}">${account.accountNumber} – ${account.holderName}</option>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="5">No accounts yet. Open one using the form above.</td></tr>`;
      options = `<option value="">No accounts yet</option>`;
    }

    document.getElementById("accountRows").innerHTML = rows;
    document.getElementById("accountCount").textContent = data.length;

    // Fill the dropdown again, but keep the account that was chosen before
    const select = document.getElementById("counterAccount");
    const chosenBefore = select.value;
    select.innerHTML = options;
    select.value = chosenBefore;
    if (select.value === "") {
      select.selectedIndex = 0; // nothing chosen yet (or it was deleted) -> choose the first one
    }

    // Show the balance of the chosen account (from the array, no API call)
    const chosen = accounts.find(function (item) {
      return item._id === select.value;
    });
    if (chosen) {
      showBalance(chosen.balance);
    } else {
      showBalance(0);
    }
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveAccount() {
  if (editingId === null) {
    createAccount();
  } else {
    updateAccount();
  }
}

// =====================================================================
// CREATE: open a new account   (Task 1: initialize the balance)
// =====================================================================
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
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(account) // convert the JS object into JSON text
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("formMessage", data.message, true);
      return;
    }

    showMessage("formMessage", `${data.message}. Opening balance: ₹${data.account.balance}`, false);
    clearForm();
    refreshPage();
  } catch (error) {
    showMessage("formMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The Edit button calls this. It puts the account's values in the form.
// (No API call: the account is already in our "accounts" array.)
// =====================================================================
function editAccount(id) {
  // find() gives the first account in the array whose _id is this id
  const account = accounts.find(function (item) {
    return item._id === id;
  });

  document.getElementById("accountNumber").value = account.accountNumber;
  document.getElementById("holderName").value = account.holderName;
  document.getElementById("balance").value = account.balance;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit Account";
  document.getElementById("saveButton").textContent = "Update Account";
  document.getElementById("cancelButton").style.display = "inline-block";
  showMessage("formMessage", `Editing the account of "${account.holderName}". Change the details and click Update Account.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the account we are editing
// =====================================================================
async function updateAccount() {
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
    const response = await fetch(`${API_URL}/accounts/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(account)
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("formMessage", data.message, true);
      return;
    }

    cancelEdit(); // go back to "add mode" (this also clears the form)
    showMessage("formMessage", data.message, false);
    refreshPage();
  } catch (error) {
    showMessage("formMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// Cancel editing: go back to "add mode"
// =====================================================================
function cancelEdit() {
  editingId = null;
  clearForm();
  document.getElementById("formTitle").textContent = "Open an Account";
  document.getElementById("saveButton").textContent = "Save Account";
  document.getElementById("cancelButton").style.display = "none";
  document.getElementById("formMessage").className = "";
  document.getElementById("formMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deleteAccount(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this account?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/accounts/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);

    // If the deleted account was open in the form, reset the form
    if (editingId === id) {
      cancelEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 2: deposit funds
// =====================================================================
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
      showMessage("counterMessage", data.message, true);
      return;
    }

    showMessage("counterMessage", data.message, false);
    showBalance(data.balance);
    refreshPage();
  } catch (error) {
    showMessage("counterMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 3: withdraw funds (the server checks there is enough money)
// =====================================================================
async function withdraw() {
  if (chosenAccountId() === "") {
    showMessage("counterMessage", "Open an account first", true);
    return;
  }

  // Read the amount the user typed
  const amount = document.getElementById("amount").value;

  try {
    const response = await fetch(`${API_URL}/withdraw/${chosenAccountId()}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amount })
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("counterMessage", data.message, true); // for example "Not enough balance"
      return;
    }

    showMessage("counterMessage", data.message, false);
    showBalance(data.balance);
    refreshPage();
  } catch (error) {
    showMessage("counterMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 4: double the balance (promotional feature)
// =====================================================================
async function doubleBalance() {
  if (chosenAccountId() === "") {
    showMessage("counterMessage", "Open an account first", true);
    return;
  }

  try {
    const response = await fetch(`${API_URL}/double/${chosenAccountId()}`, { method: "PUT" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("counterMessage", data.message, true);
      return;
    }

    showMessage("counterMessage", data.message, false);
    showBalance(data.balance);
    refreshPage();
  } catch (error) {
    showMessage("counterMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 5 (part 1): reset the balance to 0
// =====================================================================
async function resetBalance() {
  if (chosenAccountId() === "") {
    showMessage("counterMessage", "Open an account first", true);
    return;
  }

  try {
    const response = await fetch(`${API_URL}/reset/${chosenAccountId()}`, { method: "PUT" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("counterMessage", data.message, true);
      return;
    }

    showMessage("counterMessage", data.message, false);
    showBalance(data.balance);
    refreshPage();
  } catch (error) {
    showMessage("counterMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 5 (part 2): fetch the balance from the database
// The Fetch Balance button and the Account dropdown call this.
// =====================================================================
async function fetchBalance() {
  if (chosenAccountId() === "") {
    showMessage("counterMessage", "Open an account first", true);
    return;
  }

  try {
    const response = await fetch(`${API_URL}/balance/${chosenAccountId()}`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("counterMessage", data.message, true);
      return;
    }

    showMessage("counterMessage", data.message, false);
    showBalance(data.balance);
  } catch (error) {
    showMessage("counterMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
