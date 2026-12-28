// =====================================================================
//  frontend/script.js   –   Program 2: Student Admission Portal
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function               What        HTTP method   URL
//    --------------------   ---------   -----------   -----------------------
//    loadAdmissions()       Read        GET           /api/admissions
//    createAdmission()      Create      POST          /api/admissions   (Task 1)
//    updateAdmission()      Update      PUT           /api/admissions/:id
//    deleteAdmission(id)    Delete      DELETE        /api/admissions/:id
//    loadNameLength()       Task 2      GET           /api/name-length
//    loadDepartmentCode()   Task 3      GET           /api/department-code
//    replaceDepartment()    Task 4      PUT           /api/replace-department
//    loadPalindrome()       Task 5      GET           /api/palindrome
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5002)
const API_URL = "http://localhost:5002/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All admissions from the last loadAdmissions() call. The Edit button uses it to fill the form.
let admissions = [];

// Are we ADDING a new admission or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the admission with this id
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
  document.getElementById("studentName").value = "";
  document.getElementById("registrationNumber").value = "";
  document.getElementById("department").value = "";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadAdmissions();
  loadNameLength();
  loadDepartmentCode();
  loadPalindrome();
}

// =====================================================================
// READ: load all admissions and show them in the table
// =====================================================================
async function loadAdmissions() {
  try {
    const response = await fetch(`${API_URL}/admissions`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    admissions = data; // keep them for the Edit button

    // Build one table row (<tr>) for each admission
    let rows = "";
    data.forEach(function (admission, index) {
      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${admission.studentName}</td>
          <td>${admission.registrationNumber}</td>
          <td>${admission.department}</td>
          <td>
            <button class="edit" onclick="editAdmission('${admission._id}')">Edit</button>
            <button class="delete" onclick="deleteAdmission('${admission._id}')">Delete</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="5">No admissions yet. Add one using the form above.</td></tr>`;
    }

    document.getElementById("admissionRows").innerHTML = rows;
    document.getElementById("admissionCount").textContent = data.length;
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveAdmission() {
  if (editingId === null) {
    createAdmission();
  } else {
    updateAdmission();
  }
}

// =====================================================================
// CREATE: send the new admission to the server   (Task 1)
// =====================================================================
async function createAdmission() {
  // Read what the user typed in the form, into one object
  const admission = {
    studentName: document.getElementById("studentName").value,
    registrationNumber: document.getElementById("registrationNumber").value,
    department: document.getElementById("department").value
  };

  try {
    const response = await fetch(`${API_URL}/admissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(admission) // convert the JS object into JSON text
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
// The Edit button calls this. It puts the admission's values in the form.
// (No API call: the admission is already in our "admissions" array.)
// =====================================================================
function editAdmission(id) {
  // find() gives the first admission in the array whose _id is this id
  const admission = admissions.find(function (item) {
    return item._id === id;
  });

  document.getElementById("studentName").value = admission.studentName;
  document.getElementById("registrationNumber").value = admission.registrationNumber;
  document.getElementById("department").value = admission.department;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit Admission";
  document.getElementById("saveButton").textContent = "Update Admission";
  document.getElementById("cancelButton").style.display = "inline-block";
  showMessage("formMessage", `Editing "${admission.studentName}". Change the details and click Update Admission.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the admission we are editing
// =====================================================================
async function updateAdmission() {
  // Read what the user typed in the form, into one object
  const admission = {
    studentName: document.getElementById("studentName").value,
    registrationNumber: document.getElementById("registrationNumber").value,
    department: document.getElementById("department").value
  };

  try {
    const response = await fetch(`${API_URL}/admissions/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(admission)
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
  document.getElementById("formTitle").textContent = "New Admission";
  document.getElementById("saveButton").textContent = "Save Admission";
  document.getElementById("cancelButton").style.display = "none";
  document.getElementById("formMessage").className = "";
  document.getElementById("formMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deleteAdmission(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this admission?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/admissions/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);

    // If the deleted admission was open in the form, reset the form
    if (editingId === id) {
      cancelEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 2: length of each student name
// =====================================================================
async function loadNameLength() {
  try {
    const response = await fetch(`${API_URL}/name-length`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("lengthMessage", data.message, true);
      return;
    }

    // data is an array like [ { studentName: "Ravi Kumar", length: 10 }, ... ]
    let rows = "";
    data.forEach(function (item) {
      rows += `<tr><td>${item.studentName}</td><td>${item.length}</td></tr>`;
    });
    if (data.length === 0) {
      rows = `<tr><td colspan="2">No admissions yet.</td></tr>`;
    }
    document.getElementById("lengthRows").innerHTML = rows;
  } catch (error) {
    showMessage("lengthMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 3: department code of each admission
// =====================================================================
async function loadDepartmentCode() {
  try {
    const response = await fetch(`${API_URL}/department-code`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("codeMessage", data.message, true);
      return;
    }

    // data is an array like [ { department: "Computer Science and Engineering", code: "CSE" }, ... ]
    let rows = "";
    data.forEach(function (item) {
      rows += `<tr><td>${item.department}</td><td><b>${item.code}</b></td></tr>`;
    });
    if (data.length === 0) {
      rows = `<tr><td colspan="2">No admissions yet.</td></tr>`;
    }
    document.getElementById("codeRows").innerHTML = rows;
  } catch (error) {
    showMessage("codeMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 4: replace old text with new text in all department names
// =====================================================================
async function replaceDepartment() {
  // Read the two boxes into one object
  const names = {
    oldName: document.getElementById("oldName").value,
    newName: document.getElementById("newName").value
  };

  try {
    const response = await fetch(`${API_URL}/replace-department`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(names)
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("replaceMessage", data.message, true);
      return;
    }

    showMessage("replaceMessage", data.message, false);
    document.getElementById("oldName").value = "";
    document.getElementById("newName").value = "";
    refreshPage();
  } catch (error) {
    showMessage("replaceMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 5: check each registration number (palindrome = Valid)
// =====================================================================
async function loadPalindrome() {
  try {
    const response = await fetch(`${API_URL}/palindrome`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("palindromeMessage", data.message, true);
      return;
    }

    // data is an array like [ { registrationNumber: "12321", reversed: "12321", status: "Valid" }, ... ]
    let rows = "";
    data.forEach(function (item) {
      let resultClass = "invalid";
      if (item.status === "Valid") {
        resultClass = "valid";
      }
      rows += `
        <tr>
          <td>${item.registrationNumber}</td>
          <td>${item.reversed}</td>
          <td class="${resultClass}">${item.status}</td>
        </tr>`;
    });
    if (data.length === 0) {
      rows = `<tr><td colspan="3">No admissions yet.</td></tr>`;
    }
    document.getElementById("palindromeRows").innerHTML = rows;
  } catch (error) {
    showMessage("palindromeMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
