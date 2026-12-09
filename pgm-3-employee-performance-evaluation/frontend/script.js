// =====================================================================
//  frontend/script.js   –   Program 3: Employee Performance Evaluation
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What          HTTP method   URL
//    ------------------   -----------   -----------   -------------------
//    loadEmployees()      Read          GET           /api/employees
//    createEmployee()     Create        POST          /api/employees   (Task 1, 2)
//    updateEmployee()     Update        PUT           /api/employees/:id
//    deleteEmployee(id)   Delete        DELETE        /api/employees/:id
//    evaluatePromotion()  Task 3        PUT           /api/promotion
//    loadReport()         Task 4        GET           /api/report
//    showProperties(id)   Task 5        GET           /api/properties/:id
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5003)
const API_URL = "http://localhost:5003/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All employees from the last loadEmployees() call. The Edit button uses it to fill the form.
let employees = [];

// Are we ADDING a new employee or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the employee with this id
let editingId = null;

// The id of the employee shown in the Task 5 box (null = nobody chosen yet)
let shownEmployeeId = null;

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
  document.getElementById("employeeId").value = "";
  document.getElementById("name").value = "";
  document.getElementById("department").value = "";
  document.getElementById("experience").value = "";
  document.getElementById("rating").value = "";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadEmployees();
  loadReport();
  if (shownEmployeeId !== null) {
    showProperties(shownEmployeeId);
  }
}

// =====================================================================
// READ: load all employees and show them in the table
// =====================================================================
async function loadEmployees() {
  try {
    const response = await fetch(`${API_URL}/employees`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    employees = data; // keep them for the Edit button

    // Build one table row (<tr>) for each employee
    let rows = "";
    data.forEach(function (employee, index) {
      // Task 3 result. The property "promotionEligible" can be:
      //   true -> eligible,  false -> not eligible,  undefined -> not added yet
      let promotionText = `<span class="not-evaluated">Not evaluated</span>`;
      if (employee.promotionEligible === true) {
        promotionText = `<span class="eligible">Eligible</span>`;
      } else if (employee.promotionEligible === false) {
        promotionText = `<span class="not-eligible">Not eligible</span>`;
      }

      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${employee.employeeId}</td>
          <td>${employee.name}</td>
          <td>${employee.department}</td>
          <td>${employee.experience} yrs</td>
          <td>${employee.rating}</td>
          <td>${promotionText}</td>
          <td>
            <button class="edit" onclick="editEmployee('${employee._id}')">Edit</button>
            <button class="details" onclick="showProperties('${employee._id}')">Details</button>
            <button class="delete" onclick="deleteEmployee('${employee._id}')">Delete</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="8">No employees yet. Add one using the form above.</td></tr>`;
    }

    document.getElementById("employeeRows").innerHTML = rows;
    document.getElementById("employeeCount").textContent = data.length;
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveEmployee() {
  if (editingId === null) {
    createEmployee();
  } else {
    updateEmployee();
  }
}

// =====================================================================
// CREATE: send the employee object to the server, which stores it   (Task 1 + 2)
// =====================================================================
async function createEmployee() {
  // Task 1: make one employee OBJECT from what the user typed in the form
  const employee = {
    employeeId: document.getElementById("employeeId").value,
    name: document.getElementById("name").value,
    department: document.getElementById("department").value,
    experience: document.getElementById("experience").value,
    rating: document.getElementById("rating").value
  };

  try {
    const response = await fetch(`${API_URL}/employees`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(employee) // convert the JS object into JSON text
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("formMessage", data.message, true);
      return;
    }

    showMessage("formMessage", data.message, false);

    // Show the stored object. JSON.stringify(object, null, 2) writes one property per line.
    const objectBox = document.getElementById("employeeObject");
    objectBox.textContent = JSON.stringify(data.employee, null, 2);
    objectBox.style.display = "block";

    clearForm();
    refreshPage();
  } catch (error) {
    showMessage("formMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The Edit button calls this. It puts the employee's values in the form.
// (No API call: the employee is already in our "employees" array.)
// =====================================================================
function editEmployee(id) {
  // find() gives the first employee in the array whose _id is this id
  const employee = employees.find(function (item) {
    return item._id === id;
  });

  document.getElementById("employeeId").value = employee.employeeId;
  document.getElementById("name").value = employee.name;
  document.getElementById("department").value = employee.department;
  document.getElementById("experience").value = employee.experience;
  document.getElementById("rating").value = employee.rating;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit Employee";
  document.getElementById("saveButton").textContent = "Update Employee";
  document.getElementById("cancelButton").style.display = "inline-block";
  showMessage("formMessage", `Editing "${employee.name}". Change the details and click Update Employee.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the employee we are editing
// =====================================================================
async function updateEmployee() {
  // Task 1: make one employee OBJECT from what the user typed in the form
  const employee = {
    employeeId: document.getElementById("employeeId").value,
    name: document.getElementById("name").value,
    department: document.getElementById("department").value,
    experience: document.getElementById("experience").value,
    rating: document.getElementById("rating").value
  };

  try {
    const response = await fetch(`${API_URL}/employees/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(employee)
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
  document.getElementById("formTitle").textContent = "Add Employee";
  document.getElementById("saveButton").textContent = "Save Employee";
  document.getElementById("cancelButton").style.display = "none";
  document.getElementById("formMessage").className = "";
  document.getElementById("formMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deleteEmployee(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this employee?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/employees/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);

    // If the deleted employee was open in the form, reset the form
    if (editingId === id) {
      cancelEdit();
    }
    // If the deleted employee was shown in Task 5, empty that box
    if (shownEmployeeId === id) {
      shownEmployeeId = null;
      document.getElementById("propertyRows").innerHTML = "";
      document.getElementById("propertiesMessage").className = "";
      document.getElementById("propertiesMessage").textContent = "";
    }
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 3: add the "promotionEligible" property to every employee
// =====================================================================
async function evaluatePromotion() {
  try {
    const response = await fetch(`${API_URL}/promotion`, { method: "PUT" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("promotionMessage", data.message, true);
      return;
    }

    showMessage("promotionMessage", data.message, false);
    refreshPage(); // the new property now shows in the table, the report and Task 5
  } catch (error) {
    showMessage("promotionMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 4: load the employee report
// =====================================================================
async function loadReport() {
  try {
    const response = await fetch(`${API_URL}/report`);
    const report = await response.json();

    if (!response.ok) {
      showMessage("reportMessage", report.message, true);
      return;
    }

    // report is an OBJECT like { total: 4, eligible: 3, notEligible: 1, notEvaluated: 0, averageRating: "4.3" }
    document.getElementById("totalCount").textContent = report.total;
    document.getElementById("eligibleCount").textContent = report.eligible;
    document.getElementById("notEligibleCount").textContent = report.notEligible;
    document.getElementById("notEvaluatedCount").textContent = report.notEvaluated;
    document.getElementById("averageRating").textContent = report.averageRating;
  } catch (error) {
    showMessage("reportMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 5: show every property of one employee object
// The Details button calls this.
// =====================================================================
async function showProperties(id) {
  try {
    const response = await fetch(`${API_URL}/properties/${id}`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("propertiesMessage", data.message, true);
      return;
    }

    // data.properties is an ARRAY like [ { key: "name", value: "Ravi Kumar" }, ... ]
    let rows = "";
    data.properties.forEach(function (property, index) {
      rows += `
        <tr>
          <td>${index + 1}</td>
          <td><b>${property.key}</b></td>
          <td>${property.value}</td>
        </tr>`;
    });

    document.getElementById("propertyRows").innerHTML = rows;
    showMessage("propertiesMessage", data.message, false);
    shownEmployeeId = id;
  } catch (error) {
    showMessage("propertiesMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
