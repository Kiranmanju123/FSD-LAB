// =====================================================================
//  frontend/script.js   –   Program 8: Restaurant Management System
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   --------------------------
//    loadDishes()         Read        GET           /api/dishes
//    createDish()         Create      POST          /api/dishes
//    updateDish()         Update      PUT           /api/dishes/:id
//    deleteDish(id)       Delete      DELETE        /api/dishes/:id
//    loadMenu()           Task 4      GET           /api/menu
//
//  Task 2 is the 4 CRUD functions above.
//  Task 1 (MongoDB schema) and Task 3 (Express APIs) are in the backend.
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5008)
const API_URL = "http://localhost:5008/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All dishes from the last loadDishes() call. The Edit button uses it to fill the form.
let dishes = [];

// Are we ADDING a new dish or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the dish with this id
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

// Helper: empty the form (Available goes back to "Yes")
function clearForm() {
  document.getElementById("name").value = "";
  document.getElementById("category").value = "";
  document.getElementById("price").value = "";
  document.getElementById("available").value = "true";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadDishes();
  loadMenu();
}

// =====================================================================
// READ: load all dishes and show them in the table
// =====================================================================
async function loadDishes() {
  try {
    const response = await fetch(`${API_URL}/dishes`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    dishes = data; // keep them for the Edit button

    // Build one table row (<tr>) for each dish
    let rows = "";
    data.forEach(function (dish, index) {
      let availableText = `<span class="no">No</span>`;
      if (dish.available === true) {
        availableText = `<span class="yes">Yes</span>`;
      }

      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${dish.name}</td>
          <td>${dish.category}</td>
          <td>${dish.price}</td>
          <td>${availableText}</td>
          <td>
            <button class="edit" onclick="editDish('${dish._id}')">Edit</button>
            <button class="delete" onclick="deleteDish('${dish._id}')">Delete</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="6">No dishes yet. Add one using the form above.</td></tr>`;
    }

    document.getElementById("dishRows").innerHTML = rows;
    document.getElementById("dishCount").textContent = data.length;
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveDish() {
  if (editingId === null) {
    createDish();
  } else {
    updateDish();
  }
}

// =====================================================================
// CREATE: send the new dish to the server
// =====================================================================
async function createDish() {
  // Read what the user typed in the form, into one object
  const dish = {
    name: document.getElementById("name").value,
    category: document.getElementById("category").value,
    price: document.getElementById("price").value,
    available: document.getElementById("available").value
  };

  try {
    const response = await fetch(`${API_URL}/dishes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(dish) // convert the JS object into JSON text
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
// The Edit button calls this. It puts the dish's values in the form.
// (No API call: the dish is already in our "dishes" array.)
// =====================================================================
function editDish(id) {
  // find() gives the first dish in the array whose _id is this id
  const dish = dishes.find(function (item) {
    return item._id === id;
  });

  document.getElementById("name").value = dish.name;
  document.getElementById("category").value = dish.category;
  document.getElementById("price").value = dish.price;
  document.getElementById("available").value = dish.available;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit Dish";
  document.getElementById("saveButton").textContent = "Update Dish";
  document.getElementById("cancelButton").style.display = "inline-block";
  showMessage("formMessage", `Editing "${dish.name}". Change the details and click Update Dish.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the dish we are editing
// =====================================================================
async function updateDish() {
  // Read what the user typed in the form, into one object
  const dish = {
    name: document.getElementById("name").value,
    category: document.getElementById("category").value,
    price: document.getElementById("price").value,
    available: document.getElementById("available").value
  };

  try {
    const response = await fetch(`${API_URL}/dishes/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dish)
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
  document.getElementById("formTitle").textContent = "Add Dish";
  document.getElementById("saveButton").textContent = "Save Dish";
  document.getElementById("cancelButton").style.display = "none";
  document.getElementById("formMessage").className = "";
  document.getElementById("formMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deleteDish(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this dish?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/dishes/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);

    // If the deleted dish was open in the form, reset the form
    if (editingId === id) {
      cancelEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 4: display the updated menu
// It is loaded again after every add / update / delete, so it always shows the latest data.
// =====================================================================
async function loadMenu() {
  try {
    const response = await fetch(`${API_URL}/menu`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("menuMessage", data.message, true);
      return;
    }

    // Build one table row (<tr>) for each available dish
    let rows = "";
    data.forEach(function (dish) {
      // updatedAt comes as text like "2026-12-17T10:30:00.000Z".
      // toLocaleString() shows it in our own date and time.
      const lastUpdated = new Date(dish.updatedAt).toLocaleString();

      rows += `
        <tr>
          <td><b>${dish.name}</b></td>
          <td>${dish.category}</td>
          <td>${dish.price}</td>
          <td>${lastUpdated}</td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="4">No dishes are available now.</td></tr>`;
    }

    document.getElementById("menuRows").innerHTML = rows;
    document.getElementById("menuCount").textContent = data.length;
  } catch (error) {
    showMessage("menuMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
