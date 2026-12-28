// =====================================================================
//  frontend/script.js   –   Program 5: Hospital Issue Tracking Dashboard
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   -------------------
//    StatusBadge(),
//    IssueRow(),
//    IssueItem()          Task 1      (components – no API)
//    loadIssues()         Read        GET           /api/issues      (Task 2)
//    createIssue()        Create      POST          /api/issues
//    updateIssue()        Update      PUT           /api/issues/:id
//    deleteIssue(id)      Delete      DELETE        /api/issues/:id
//    loadStatusCount()    Task 3      GET           /api/status-count
//    loadOrganized()      Task 4      GET           /api/organize
//    loadStatusList()     Task 5      GET           /api/status/:status
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5005)
const API_URL = "http://localhost:5005/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All issues from the last loadIssues() call. The Edit button uses it to fill the form.
let issues = [];

// Are we ADDING a new issue or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the issue with this id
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

// Helper: empty the form (status goes back to "Open")
function clearForm() {
  document.getElementById("title").value = "";
  document.getElementById("description").value = "";
  document.getElementById("category").value = "";
  document.getElementById("priority").value = "";
  document.getElementById("status").value = "Open";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadIssues();
  loadStatusCount();
  loadOrganized();
  loadStatusList();
}

// =====================================================================
// TASK 1: COMPONENTS
// ---------------------------------------------------------------------
// A component is a small function that makes ONE piece of the page.
// It gets some data and gives back HTML text.
// (React components work the same way: a function that returns a piece of the page.)
// We use each component many times, once for every issue.
// =====================================================================

// Component 1: a coloured status label (used for Task 3)
function StatusBadge(status) {
  let colour = "green"; // Resolved
  if (status === "Open") {
    colour = "red";
  } else if (status === "In Progress") {
    colour = "blue";
  }
  return `<span class="status ${colour}">${status}</span>`;
}

// Component 2: one row of the All Issues table (Task 2: title and description)
function IssueRow(issue, number) {
  return `
    <tr>
      <td>${number}</td>
      <td>
        <b>${issue.title}</b>
        <div class="description">${issue.description}</div>
      </td>
      <td>${issue.category}</td>
      <td>${issue.priority}</td>
      <td>${StatusBadge(issue.status)}</td>
      <td>
        <button class="edit" onclick="editIssue('${issue._id}')">Edit</button>
        <button class="delete" onclick="deleteIssue('${issue._id}')">Delete</button>
      </td>
    </tr>`;
}

// Component 3: one item of a list (used for Task 4 and Task 5)
function IssueItem(issue) {
  return `<li>${issue.title} – ${issue.priority} priority ${StatusBadge(issue.status)}</li>`;
}

// =====================================================================
// TASK 5: RENDER A DYNAMIC LIST
// Takes an ARRAY of issues and makes one <li> (IssueItem) for each one,
// inside the <ul> with this id. Used by Task 4 and Task 5.
// =====================================================================
function renderList(listId, issueArray) {
  let items = "";
  issueArray.forEach(function (issue) {
    items += IssueItem(issue);
  });

  if (issueArray.length === 0) {
    items = `<li class="hint">No issues</li>`;
  }

  document.getElementById(listId).innerHTML = items;
}

// =====================================================================
// READ: load all issues and show them in the table   (Task 2)
// =====================================================================
async function loadIssues() {
  try {
    const response = await fetch(`${API_URL}/issues`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    issues = data; // keep them for the Edit button

    // One table row for each issue, made by the IssueRow component
    let rows = "";
    data.forEach(function (issue, index) {
      rows += IssueRow(issue, index + 1);
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="6">No issues yet. Report one using the form above.</td></tr>`;
    }

    document.getElementById("issueRows").innerHTML = rows;
    document.getElementById("issueCount").textContent = data.length;
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveIssue() {
  if (editingId === null) {
    createIssue();
  } else {
    updateIssue();
  }
}

// =====================================================================
// CREATE: send the new issue to the server
// =====================================================================
async function createIssue() {
  // Read what the user typed in the form, into one object
  const issue = {
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    category: document.getElementById("category").value,
    priority: document.getElementById("priority").value,
    status: document.getElementById("status").value
  };

  try {
    const response = await fetch(`${API_URL}/issues`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(issue) // convert the JS object into JSON text
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("formMessage", data.message, true);
      return;
    }

    showMessage("formMessage", data.message, false);
    clearForm();
    refreshPage();
  } catch (error) {
    showMessage("formMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The Edit button calls this. It puts the issue's values in the form.
// (No API call: the issue is already in our "issues" array.)
// =====================================================================
function editIssue(id) {
  // find() gives the first issue in the array whose _id is this id
  const issue = issues.find(function (item) {
    return item._id === id;
  });

  document.getElementById("title").value = issue.title;
  document.getElementById("description").value = issue.description;
  document.getElementById("category").value = issue.category;
  document.getElementById("priority").value = issue.priority;
  document.getElementById("status").value = issue.status;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit Issue";
  document.getElementById("saveButton").textContent = "Update Issue";
  document.getElementById("cancelButton").style.display = "inline-block";
  showMessage("formMessage", `Editing "${issue.title}". Change the details (or the status) and click Update Issue.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the issue we are editing
// =====================================================================
async function updateIssue() {
  // Read what the user typed in the form, into one object
  const issue = {
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    category: document.getElementById("category").value,
    priority: document.getElementById("priority").value,
    status: document.getElementById("status").value
  };

  try {
    const response = await fetch(`${API_URL}/issues/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(issue)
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
  document.getElementById("formTitle").textContent = "Report an Issue";
  document.getElementById("saveButton").textContent = "Save Issue";
  document.getElementById("cancelButton").style.display = "none";
  document.getElementById("formMessage").className = "";
  document.getElementById("formMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deleteIssue(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this issue?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/issues/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);

    // If the deleted issue was open in the form, reset the form
    if (editingId === id) {
      cancelEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 3: show how many issues have each status
// =====================================================================
async function loadStatusCount() {
  try {
    const response = await fetch(`${API_URL}/status-count`);
    const count = await response.json();

    if (!response.ok) {
      showMessage("statusMessage", count.message, true);
      return;
    }

    // count is an object like { total: 4, open: 2, inProgress: 1, resolved: 1 }
    document.getElementById("totalCount").textContent = count.total;
    document.getElementById("openCount").textContent = count.open;
    document.getElementById("inProgressCount").textContent = count.inProgress;
    document.getElementById("resolvedCount").textContent = count.resolved;
  } catch (error) {
    showMessage("statusMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 4: show the issues organized by category (3 lists)
// =====================================================================
async function loadOrganized() {
  try {
    const response = await fetch(`${API_URL}/organize`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("organizeMessage", data.message, true);
      return;
    }

    // data is an object with 3 arrays:
    // { medicalEquipment: [...], softwareSystems: [...], networkingDevices: [...] }
    renderList("medicalList", data.medicalEquipment);
    renderList("softwareList", data.softwareSystems);
    renderList("networkingList", data.networkingDevices);
  } catch (error) {
    showMessage("organizeMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 5: load the issues of the chosen status and render the list
// =====================================================================
async function loadStatusList() {
  const status = document.getElementById("statusFilter").value;

  try {
    // encodeURIComponent makes the text safe for a URL ("In Progress" has a space)
    const response = await fetch(`${API_URL}/status/${encodeURIComponent(status)}`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("filterMessage", data.message, true);
      return;
    }

    renderList("statusList", data);
  } catch (error) {
    showMessage("filterMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
