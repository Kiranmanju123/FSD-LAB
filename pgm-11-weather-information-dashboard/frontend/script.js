// =====================================================================
//  frontend/script.js   –   Program 11: Weather Information Dashboard
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   --------------------------
//    loadCities()         Read        GET           /api/cities
//    createCity()         Create      POST          /api/cities
//    updateCity()         Update      PUT           /api/cities/:id
//    deleteCity(id)       Delete      DELETE        /api/cities/:id
//    getWeather()         Task        GET           /api/weather/:city
//
//  Our page does not call the public weather API itself. It calls our own backend,
//  and the backend calls the public weather API.
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5011)
const API_URL = "http://localhost:5011/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All cities from the last loadCities() call. The Edit button uses it to fill the form.
let cities = [];

// Are we ADDING a new city or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the city with this id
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
  document.getElementById("name").value = "";
  document.getElementById("note").value = "";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadCities();
}

// =====================================================================
// READ: load all cities and show them in the table
// =====================================================================
async function loadCities() {
  try {
    const response = await fetch(`${API_URL}/cities`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    cities = data; // keep them for the Edit button

    // Build one table row (<tr>) for each city
    let rows = "";
    data.forEach(function (city, index) {
      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${city.name}</td>
          <td>${city.note}</td>
          <td>
            <button class="edit" onclick="editCity('${city._id}')">Edit</button>
            <button class="delete" onclick="deleteCity('${city._id}')">Delete</button>
            <button class="details" onclick="showSavedCity('${city._id}')">Weather</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="4">No cities yet. Add one using the form above.</td></tr>`;
    }

    document.getElementById("cityRows").innerHTML = rows;
    document.getElementById("cityCount").textContent = data.length;
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveCity() {
  if (editingId === null) {
    createCity();
  } else {
    updateCity();
  }
}

// =====================================================================
// CREATE: send the new city to the server
// =====================================================================
async function createCity() {
  // Read what the user typed in the form, into one object
  const city = {
    name: document.getElementById("name").value,
    note: document.getElementById("note").value
  };

  try {
    const response = await fetch(`${API_URL}/cities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(city) // convert the JS object into JSON text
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
// The Edit button calls this. It puts the city's values in the form.
// (No API call: the city is already in our "cities" array.)
// =====================================================================
function editCity(id) {
  // find() gives the first city in the array whose _id is this id
  const city = cities.find(function (item) {
    return item._id === id;
  });

  document.getElementById("name").value = city.name;
  document.getElementById("note").value = city.note;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit City";
  document.getElementById("saveButton").textContent = "Update City";
  document.getElementById("cancelButton").style.display = "inline-block";
  showMessage("formMessage", `Editing "${city.name}". Change the details and click Update City.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the city we are editing
// =====================================================================
async function updateCity() {
  // Read what the user typed in the form, into one object
  const city = {
    name: document.getElementById("name").value,
    note: document.getElementById("note").value
  };

  try {
    const response = await fetch(`${API_URL}/cities/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(city)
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
  document.getElementById("formTitle").textContent = "Add City";
  document.getElementById("saveButton").textContent = "Save City";
  document.getElementById("cancelButton").style.display = "none";
  document.getElementById("formMessage").className = "";
  document.getElementById("formMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deleteCity(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this city?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/cities/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);

    // If the deleted city was open in the form, reset the form
    if (editingId === id) {
      cancelEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK: search any city and display its current weather
// =====================================================================
async function getWeather() {
  const city = document.getElementById("searchCity").value;
  if (city === "") {
    showMessage("weatherMessage", "Type a city name", true);
    return;
  }

  // Hide the old weather while we wait for the new one
  document.getElementById("weatherBoxes").style.display = "none";
  showMessage("weatherMessage", "Getting the weather ...", false);

  try {
    // encodeURIComponent makes the text safe for a URL (for example the space in "New Delhi")
    const response = await fetch(`${API_URL}/weather/${encodeURIComponent(city)}`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("weatherMessage", data.message, true); // for example "City not found"
      return;
    }

    // data is an object like
    // { city: "Mysuru", country: "India", temperature: "24", humidity: "70", windSpeed: "8", condition: "Cloudy" }
    document.getElementById("temperature").textContent = `${data.temperature} °C`;
    document.getElementById("condition").textContent = data.condition;
    document.getElementById("humidity").textContent = `${data.humidity} %`;
    document.getElementById("windSpeed").textContent = `${data.windSpeed} km/h`;
    document.getElementById("weatherBoxes").style.display = "flex";

    showMessage("weatherMessage", `Current weather in ${data.city}, ${data.country}`, false);
  } catch (error) {
    showMessage("weatherMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The Weather button of a saved city calls this.
// It puts the city name in the search box and gets its weather.
// =====================================================================
function showSavedCity(id) {
  const city = cities.find(function (item) {
    return item._id === id;
  });

  document.getElementById("searchCity").value = city.name;
  document.getElementById("weatherCard").scrollIntoView(); // scroll down to the weather
  getWeather();
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
