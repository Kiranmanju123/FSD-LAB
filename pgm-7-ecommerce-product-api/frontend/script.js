// =====================================================================
//  frontend/script.js   –   Program 7: E-Commerce Product API
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   --------------------------
//    loadProducts()       Read        GET           /api/products
//    createProduct()      Create      POST          /api/products
//    updateProduct()      Update      PUT           /api/products/:id
//    deleteProduct(id)    Delete      DELETE        /api/products/:id
//    sendRequest()        Task 5      (the method chosen on the page)
//
//  Task 2 is the CRUD functions above.
//  Task 1 (Express server), Task 3 (validate) and Task 4 (log) are in the backend.
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5007)
const API_URL = "http://localhost:5007/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All products from the last loadProducts() call. The Edit button uses it to fill the form.
let products = [];

// Are we ADDING a new product or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the product with this id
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
  document.getElementById("category").value = "";
  document.getElementById("price").value = "";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadProducts();
}

// =====================================================================
// READ: load all products and show them in the table
// =====================================================================
async function loadProducts() {
  try {
    const response = await fetch(`${API_URL}/products`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    products = data; // keep them for the Edit button

    // Build one table row (<tr>) for each product
    let rows = "";
    data.forEach(function (product, index) {
      rows += `
        <tr>
          <td>${index + 1}</td>
          <td><code>${product._id}</code></td>
          <td>${product.name}</td>
          <td>${product.category}</td>
          <td>${product.price}</td>
          <td>
            <button class="edit" onclick="editProduct('${product._id}')">Edit</button>
            <button class="delete" onclick="deleteProduct('${product._id}')">Delete</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="6">No products yet. Add one using the form above.</td></tr>`;
    }

    document.getElementById("productRows").innerHTML = rows;
    document.getElementById("productCount").textContent = data.length;
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveProduct() {
  if (editingId === null) {
    createProduct();
  } else {
    updateProduct();
  }
}

// =====================================================================
// CREATE: send the new product to the server
// =====================================================================
async function createProduct() {
  // Read what the user typed in the form, into one object
  const product = {
    name: document.getElementById("name").value,
    category: document.getElementById("category").value,
    price: document.getElementById("price").value
  };

  try {
    const response = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(product) // convert the JS object into JSON text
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
// The Edit button calls this. It puts the product's values in the form.
// (No API call: the product is already in our "products" array.)
// =====================================================================
function editProduct(id) {
  // find() gives the first product in the array whose _id is this id
  const product = products.find(function (item) {
    return item._id === id;
  });

  document.getElementById("name").value = product.name;
  document.getElementById("category").value = product.category;
  document.getElementById("price").value = product.price;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit Product";
  document.getElementById("saveButton").textContent = "Update Product";
  document.getElementById("cancelButton").style.display = "inline-block";
  showMessage("formMessage", `Editing "${product.name}". Change the details and click Update Product.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the product we are editing
// =====================================================================
async function updateProduct() {
  // Read what the user typed in the form, into one object
  const product = {
    name: document.getElementById("name").value,
    category: document.getElementById("category").value,
    price: document.getElementById("price").value
  };

  try {
    const response = await fetch(`${API_URL}/products/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product)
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
  document.getElementById("formTitle").textContent = "Add Product";
  document.getElementById("saveButton").textContent = "Save Product";
  document.getElementById("cancelButton").style.display = "none";
  document.getElementById("formMessage").className = "";
  document.getElementById("formMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deleteProduct(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this product?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/products/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);

    // If the deleted product was open in the form, reset the form
    if (editingId === id) {
      cancelEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 5: test the APIs using JSON data (like a small Postman)
// =====================================================================
async function sendRequest() {
  // Read what the user chose and typed
  const method = document.getElementById("testMethod").value;
  const id = document.getElementById("testId").value;
  const json = document.getElementById("testJson").value;

  // PUT and DELETE need the id of the product in the URL
  let url = `${API_URL}/products`;
  if (method === "PUT" || method === "DELETE") {
    if (id === "") {
      showMessage("testMessage", "Copy a product id from the table first", true);
      return;
    }
    url = `${API_URL}/products/${id}`;
  }

  // Only POST and PUT send data. The text in the box is already JSON, so no JSON.stringify here.
  const options = { method: method };
  if (method === "POST" || method === "PUT") {
    options.headers = { "Content-Type": "application/json" };
    options.body = json;
  }

  try {
    const response = await fetch(url, options);
    const data = await response.json();

    // Show the reply exactly as the API sent it
    document.getElementById("testReply").textContent = JSON.stringify(data, null, 2);

    if (!response.ok) {
      showMessage("testMessage", `Status ${response.status}: ${data.message}`, true);
      return;
    }

    showMessage("testMessage", `Status ${response.status}: OK`, false);
    refreshPage();
  } catch (error) {
    showMessage("testMessage", "No JSON reply. Check your JSON (quotes and commas), and that the server is running.", true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
