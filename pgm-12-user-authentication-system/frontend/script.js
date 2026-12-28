// =====================================================================
//  frontend/script.js   –   Program 12: User Authentication System
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   --------------------------
//    registerUser()       Create      POST          /api/register
//    loginUser()          Login       POST          /api/login
//    loadProfile()        Protected   GET           /api/portal/profile
//    logoutUser()         Logout      POST          /api/portal/logout
//    loadUsers()          Read        GET           /api/portal/users       (admin)
//    changeRole(id)       Update      PUT           /api/portal/users/:id   (admin)
//    deleteUser(id)       Delete      DELETE        /api/portal/users/:id   (admin)
//
//  After login the server gives us a TOKEN (a long secret text).
//  We send it with every /api/portal request, so the server knows who we are.
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5012)
const API_URL = "http://localhost:5012/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// The token of the logged in user ("" = nobody is logged in).
// localStorage keeps it in the browser, so we are still logged in after a page refresh.
let token = localStorage.getItem("token");
if (token === null) {
  token = "";
}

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

// Helper: empty a message box
function clearMessage(elementId) {
  document.getElementById(elementId).className = "";
  document.getElementById(elementId).textContent = "";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadProfile();
  loadUsers();
}

// =====================================================================
// CREATE: register a new user
// =====================================================================
async function registerUser() {
  // Read what the user typed in the form, into one object
  const user = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value
  };

  try {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(user) // convert the JS object into JSON text
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("registerMessage", data.message, true);
      return;
    }

    showMessage("registerMessage", data.message, false);
    document.getElementById("name").value = "";
    document.getElementById("email").value = "";
    document.getElementById("password").value = "";
    refreshPage();
  } catch (error) {
    showMessage("registerMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// LOGIN: send email and password, get a token back
// =====================================================================
async function loginUser() {
  // Read what the user typed in the form, into one object
  const user = {
    email: document.getElementById("loginEmail").value,
    password: document.getElementById("loginPassword").value
  };

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user)
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("loginMessage", data.message, true); // for example "Wrong email or password"
      return;
    }

    // Keep the token: in the variable, and in the browser
    token = data.token;
    localStorage.setItem("token", token);

    showMessage("loginMessage", data.message, false);
    document.getElementById("loginEmail").value = "";
    document.getElementById("loginPassword").value = "";
    refreshPage(); // now the protected pages open
  } catch (error) {
    showMessage("loginMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// PROTECTED PAGE 1: my profile   (AUTHENTICATION: every logged in user)
// =====================================================================
async function loadProfile() {
  try {
    const response = await fetch(`${API_URL}/portal/profile`, {
      headers: { Authorization: token } // show our token to the server
    });
    const data = await response.json();

    if (!response.ok) {
      document.getElementById("profileBox").style.display = "none";
      showMessage("profileMessage", `${response.status}: ${data.message}`, true); // 401: Please login first
      return;
    }

    clearMessage("profileMessage");
    document.getElementById("profileName").textContent = data.name;
    document.getElementById("profileEmail").textContent = data.email;
    document.getElementById("profileRole").textContent = data.role;
    document.getElementById("profileBox").style.display = "block";
  } catch (error) {
    showMessage("profileMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// LOGOUT: the server forgets the token, and so do we
// =====================================================================
async function logoutUser() {
  try {
    const response = await fetch(`${API_URL}/portal/logout`, {
      method: "POST",
      headers: { Authorization: token }
    });
    const data = await response.json();

    token = "";
    localStorage.removeItem("token");

    showMessage("loginMessage", data.message, false);
    clearMessage("listMessage");
    refreshPage(); // now the protected pages are closed again
  } catch (error) {
    showMessage("loginMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// PROTECTED PAGE 2: all users   (AUTHORIZATION: only an admin)
// READ: load all users and show them in the table
// =====================================================================
async function loadUsers() {
  try {
    const response = await fetch(`${API_URL}/portal/users`, {
      headers: { Authorization: token }
    });
    const data = await response.json();

    if (!response.ok) {
      document.getElementById("usersBox").style.display = "none";
      showMessage("usersMessage", `${response.status}: ${data.message}`, true); // 401 or 403
      return;
    }

    // Build one table row (<tr>) for each user
    let rows = "";
    data.forEach(function (user, index) {
      // The button changes the role to the other one
      let newRole = "admin";
      if (user.role === "admin") {
        newRole = "employee";
      }

      // Anybody can register, so a name could have HTML code in it.
      // "&lt;" shows the sign < as normal text, so such code never runs on the admin's page.
      const name = user.name.replaceAll("<", "&lt;");
      const email = user.email.replaceAll("<", "&lt;");

      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${name}</td>
          <td>${email}</td>
          <td>${user.role}</td>
          <td>
            <button class="edit" onclick="changeRole('${user._id}', '${newRole}')">Make ${newRole}</button>
            <button class="delete" onclick="deleteUser('${user._id}')">Delete</button>
          </td>
        </tr>`;
    });

    clearMessage("usersMessage");
    document.getElementById("userRows").innerHTML = rows;
    document.getElementById("userCount").textContent = data.length;
    document.getElementById("usersBox").style.display = "block";
  } catch (error) {
    showMessage("usersMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// UPDATE: change the role of a user   (only an admin)
// =====================================================================
async function changeRole(id, newRole) {
  try {
    const response = await fetch(`${API_URL}/portal/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: token },
      body: JSON.stringify({ role: newRole })
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// DELETE: the Delete button calls this   (only an admin)
// =====================================================================
async function deleteUser(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this user?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/portal/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: token }
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
