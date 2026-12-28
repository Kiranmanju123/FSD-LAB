// =====================================================================
//  frontend/script.js   –   Program 10: Campus Placement Management System
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   --------------------------
//    loadCompanies()      Read        GET           /api/companies
//    createCompany()      Create      POST          /api/companies
//    updateCompany()      Update      PUT           /api/companies/:id
//    deleteCompany(id)    Delete      DELETE        /api/companies/:id
//    loadStudents()       Read        GET           /api/students
//    createStudent()      Create      POST          /api/students
//    updateStudent()      Update      PUT           /api/students/:id
//    deleteStudent(id)    Delete      DELETE        /api/students/:id
//    loadDashboard()      Task 4      GET           /api/dashboard/:companyName
//    changeStatus()       Task 4      PUT           /api/students/:id
//    loadReport()         Task 5      GET           /api/report
//
//  Task 1 (registration forms) is in index.html.
//  Task 2 is the 4 company functions, Task 3 is the 4 student functions.
//  The company functions and the student functions are the same. Only the names change.
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5010)
const API_URL = "http://localhost:5010/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All companies from the last loadCompanies() call. The Edit button uses it to fill the form.
let companies = [];

// Are we ADDING a new company or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the company with this id
let editingCompanyId = null;

// All students from the last loadStudents() call. The Edit button uses it to fill the form.
let students = [];

// Are we ADDING a new student or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the student with this id
let editingStudentId = null;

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

// Helper: empty the company form
function clearCompanyForm() {
  document.getElementById("companyName").value = "";
  document.getElementById("jobRole").value = "";
  document.getElementById("salary").value = "";
}

// Helper: empty the student form
function clearStudentForm() {
  document.getElementById("studentName").value = "";
  document.getElementById("registrationNumber").value = "";
  document.getElementById("branch").value = "";
  document.getElementById("appliedCompany").value = "";
}

// Helper: put all companies in a dropdown, and keep the company that was chosen before
function fillCompanyList(selectId) {
  const select = document.getElementById(selectId);
  const chosenBefore = select.value;

  let options = `<option value="">-- Choose a company --</option>`;
  companies.forEach(function (company) {
    options += `<option value="${company.companyName}">${company.companyName}</option>`;
  });

  select.innerHTML = options;
  select.value = chosenBefore;
  if (select.selectedIndex === -1) {
    select.value = ""; // that company was deleted
  }
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadCompanies();
  loadStudents();
  loadReport();
}

// =====================================================================
// READ: load all companies and show them in the table   (Task 2)
// =====================================================================
async function loadCompanies() {
  try {
    const response = await fetch(`${API_URL}/companies`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("companyListMessage", data.message, true);
      return;
    }
    companies = data; // keep them for the Edit button

    // Build one table row (<tr>) for each company
    let rows = "";
    data.forEach(function (company, index) {
      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${company.companyName}</td>
          <td>${company.jobRole}</td>
          <td>${company.salary}</td>
          <td>
            <button class="edit" onclick="editCompany('${company._id}')">Edit</button>
            <button class="delete" onclick="deleteCompany('${company._id}')">Delete</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="5">No companies yet. Add one using the form above.</td></tr>`;
    }

    document.getElementById("companyRows").innerHTML = rows;
    document.getElementById("companyCount").textContent = data.length;

    // The company list has changed, so fill the 2 dropdowns again and load the dashboard
    fillCompanyList("appliedCompany");
    fillCompanyList("dashboardCompany");
    loadDashboard();
  } catch (error) {
    showMessage("companyListMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveCompany() {
  if (editingCompanyId === null) {
    createCompany();
  } else {
    updateCompany();
  }
}

// =====================================================================
// CREATE: send the new company to the server
// =====================================================================
async function createCompany() {
  // Read what the user typed in the form, into one object
  const company = {
    companyName: document.getElementById("companyName").value,
    jobRole: document.getElementById("jobRole").value,
    salary: document.getElementById("salary").value
  };

  try {
    const response = await fetch(`${API_URL}/companies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(company) // convert the JS object into JSON text
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("companyFormMessage", data.message, true);
      return;
    }

    showMessage("companyFormMessage", data.message, false);
    clearCompanyForm();
    refreshPage();
  } catch (error) {
    showMessage("companyFormMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The Edit button calls this. It puts the company's values in the form.
// (No API call: the company is already in our "companies" array.)
// =====================================================================
function editCompany(id) {
  // find() gives the first company in the array whose _id is this id
  const company = companies.find(function (item) {
    return item._id === id;
  });

  document.getElementById("companyName").value = company.companyName;
  document.getElementById("jobRole").value = company.jobRole;
  document.getElementById("salary").value = company.salary;

  // Switch the form to "edit mode"
  editingCompanyId = id;
  document.getElementById("companyFormTitle").textContent = "Edit Company";
  document.getElementById("companySaveButton").textContent = "Update Company";
  document.getElementById("companyCancelButton").style.display = "inline-block";
  showMessage("companyFormMessage", `Editing "${company.companyName}". Change the details and click Update Company.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the company we are editing
// =====================================================================
async function updateCompany() {
  // Read what the user typed in the form, into one object
  const company = {
    companyName: document.getElementById("companyName").value,
    jobRole: document.getElementById("jobRole").value,
    salary: document.getElementById("salary").value
  };

  try {
    const response = await fetch(`${API_URL}/companies/${editingCompanyId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(company)
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("companyFormMessage", data.message, true);
      return;
    }

    cancelCompanyEdit(); // go back to "add mode" (this also clears the form)
    showMessage("companyFormMessage", data.message, false);
    refreshPage();
  } catch (error) {
    showMessage("companyFormMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// Cancel editing: go back to "add mode"
// =====================================================================
function cancelCompanyEdit() {
  editingCompanyId = null;
  clearCompanyForm();
  document.getElementById("companyFormTitle").textContent = "Add Company";
  document.getElementById("companySaveButton").textContent = "Save Company";
  document.getElementById("companyCancelButton").style.display = "none";
  document.getElementById("companyFormMessage").className = "";
  document.getElementById("companyFormMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deleteCompany(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this company?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/companies/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("companyListMessage", data.message, true);
      return;
    }

    showMessage("companyListMessage", data.message, false);

    // If the deleted company was open in the form, reset the form
    if (editingCompanyId === id) {
      cancelCompanyEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("companyListMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// READ: load all students and show them in the table   (Task 3)
// =====================================================================
async function loadStudents() {
  try {
    const response = await fetch(`${API_URL}/students`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("studentListMessage", data.message, true);
      return;
    }
    students = data; // keep them for the Edit button

    // Build one table row (<tr>) for each student
    let rows = "";
    data.forEach(function (student, index) {
      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${student.studentName}</td>
          <td>${student.registrationNumber}</td>
          <td>${student.branch}</td>
          <td>${student.companyName}</td>
          <td>${student.status}</td>
          <td>
            <button class="edit" onclick="editStudent('${student._id}')">Edit</button>
            <button class="delete" onclick="deleteStudent('${student._id}')">Delete</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="7">No students yet. Add one using the form above.</td></tr>`;
    }

    document.getElementById("studentRows").innerHTML = rows;
    document.getElementById("studentCount").textContent = data.length;
  } catch (error) {
    showMessage("studentListMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveStudent() {
  if (editingStudentId === null) {
    createStudent();
  } else {
    updateStudent();
  }
}

// =====================================================================
// CREATE: send the new student to the server   (Task 1 + Task 3)
// =====================================================================
async function createStudent() {
  // Read what the user typed in the form, into one object
  const student = {
    studentName: document.getElementById("studentName").value,
    registrationNumber: document.getElementById("registrationNumber").value,
    branch: document.getElementById("branch").value,
    companyName: document.getElementById("appliedCompany").value
  };

  try {
    const response = await fetch(`${API_URL}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(student) // convert the JS object into JSON text
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("studentFormMessage", data.message, true);
      return;
    }

    showMessage("studentFormMessage", data.message, false);
    clearStudentForm();
    refreshPage();
  } catch (error) {
    showMessage("studentFormMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The Edit button calls this. It puts the student's values in the form.
// (No API call: the student is already in our "students" array.)
// =====================================================================
function editStudent(id) {
  // find() gives the first student in the array whose _id is this id
  const student = students.find(function (item) {
    return item._id === id;
  });

  document.getElementById("studentName").value = student.studentName;
  document.getElementById("registrationNumber").value = student.registrationNumber;
  document.getElementById("branch").value = student.branch;
  document.getElementById("appliedCompany").value = student.companyName;

  // Switch the form to "edit mode"
  editingStudentId = id;
  document.getElementById("studentFormTitle").textContent = "Edit Student";
  document.getElementById("studentSaveButton").textContent = "Update Student";
  document.getElementById("studentCancelButton").style.display = "inline-block";
  showMessage("studentFormMessage", `Editing "${student.studentName}". Change the details and click Update Student.`, false);

  document.getElementById("studentForm").scrollIntoView(); // scroll up to the student form
}

// =====================================================================
// UPDATE: save the changes of the student we are editing
// =====================================================================
async function updateStudent() {
  // Read what the user typed in the form, into one object
  const student = {
    studentName: document.getElementById("studentName").value,
    registrationNumber: document.getElementById("registrationNumber").value,
    branch: document.getElementById("branch").value,
    companyName: document.getElementById("appliedCompany").value
  };

  try {
    const response = await fetch(`${API_URL}/students/${editingStudentId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("studentFormMessage", data.message, true);
      return;
    }

    cancelStudentEdit(); // go back to "add mode" (this also clears the form)
    showMessage("studentFormMessage", data.message, false);
    refreshPage();
  } catch (error) {
    showMessage("studentFormMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// Cancel editing: go back to "add mode"
// =====================================================================
function cancelStudentEdit() {
  editingStudentId = null;
  clearStudentForm();
  document.getElementById("studentFormTitle").textContent = "Student Registration";
  document.getElementById("studentSaveButton").textContent = "Register Student";
  document.getElementById("studentCancelButton").style.display = "none";
  document.getElementById("studentFormMessage").className = "";
  document.getElementById("studentFormMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deleteStudent(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this student?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/students/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("studentListMessage", data.message, true);
      return;
    }

    showMessage("studentListMessage", data.message, false);

    // If the deleted student was open in the form, reset the form
    if (editingStudentId === id) {
      cancelStudentEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("studentListMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 4: recruiter dashboard – the students of the chosen company
// =====================================================================
async function loadDashboard() {
  const companyName = document.getElementById("dashboardCompany").value;
  if (companyName === "") {
    document.getElementById("dashboardRows").innerHTML = `<tr><td colspan="5">Choose a company first.</td></tr>`;
    return;
  }

  try {
    // encodeURIComponent makes the text safe for a URL (for example a space)
    const response = await fetch(`${API_URL}/dashboard/${encodeURIComponent(companyName)}`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("dashboardMessage", data.message, true);
      return;
    }

    // Build one table row (<tr>) for each student of this company
    let rows = "";
    data.forEach(function (student) {
      rows += `
        <tr>
          <td>${student.studentName}</td>
          <td>${student.registrationNumber}</td>
          <td>${student.branch}</td>
          <td>${student.status}</td>
          <td>
            <button class="select" onclick="changeStatus('${student._id}', 'Selected')">Select</button>
            <button class="delete" onclick="changeStatus('${student._id}', 'Rejected')">Reject</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="5">No student has registered for this company yet.</td></tr>`;
    }

    document.getElementById("dashboardRows").innerHTML = rows;
  } catch (error) {
    showMessage("dashboardMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 4: the recruiter clicks Select or Reject
// =====================================================================
async function changeStatus(id, status) {
  try {
    const response = await fetch(`${API_URL}/students/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: status })
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("dashboardMessage", data.message, true);
      return;
    }

    showMessage("dashboardMessage", `"${data.student.studentName}" is ${data.student.status}`, false);
    refreshPage();
  } catch (error) {
    showMessage("dashboardMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 5: placement report
// =====================================================================
async function loadReport() {
  try {
    const response = await fetch(`${API_URL}/report`);
    const report = await response.json();

    if (!response.ok) {
      showMessage("reportMessage", report.message, true);
      return;
    }

    // report is an object like { companies: 2, registrations: 3, selected: 1, rows: [...] }
    document.getElementById("companiesTotal").textContent = report.companies;
    document.getElementById("registrationsTotal").textContent = report.registrations;
    document.getElementById("selectedTotal").textContent = report.selected;

    // Build one table row (<tr>) for each company
    let rows = "";
    report.rows.forEach(function (row) {
      rows += `
        <tr>
          <td>${row.companyName}</td>
          <td>${row.salary}</td>
          <td>${row.applied}</td>
          <td>${row.selected}</td>
        </tr>`;
    });

    if (report.rows.length === 0) {
      rows = `<tr><td colspan="4">No companies yet.</td></tr>`;
    }

    document.getElementById("reportRows").innerHTML = rows;
  } catch (error) {
    showMessage("reportMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
