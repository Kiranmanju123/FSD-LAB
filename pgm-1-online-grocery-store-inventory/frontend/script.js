// =====================================================================
//  frontend/script.js   –   Program 1: Online Grocery Store Inventory
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   --------------------------
//    loadProducts()       Read        GET           /api/products
//    createProduct()      Create      POST          /api/products
//    updateProduct()      Update      PUT           /api/products/:id
//    deleteProduct(id)    Delete      DELETE        /api/products/:id
//    showWelcome()        Task 1      GET           /api/welcome/:name
//    calculateTotal()     Task 2      POST          /api/total
//    loadCategories()     Task 3, 4   GET           /api/categories
//    searchCategory()     Task 5      GET           /api/search-category/:name
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5001)
const API_URL = "http://localhost:5001/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All products from the last loadProducts() call. Edit and Task 2 use it.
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
  loadCategories();
}

// =====================================================================
// READ: load all products and show them in the table
// (Task 2's table is made here too, because it needs the same products)
// =====================================================================
async function loadProducts() {
  try {
    const response = await fetch(`${API_URL}/products`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    products = data; // keep them for Edit and Task 2

    // Build one table row (<tr>) for each product
    let rows = "";
    let cartRows = "";
    data.forEach(function (product, index) {
      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${product.name}</td>
          <td>${product.category}</td>
          <td>${product.price}</td>
          <td>
            <button class="edit" onclick="editProduct('${product._id}')">Edit</button>
            <button class="delete" onclick="deleteProduct('${product._id}')">Delete</button>
          </td>
        </tr>`;

      // Task 2: one row with a quantity box for each product
      cartRows += `
        <tr>
          <td>${product.name}</td>
          <td>${product.price}</td>
          <td><input type="number" class="qty-input" id="qty-${product._id}" value="0" min="0"></td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="5">No products yet. Add one using the form above.</td></tr>`;
      cartRows = `<tr><td colspan="3">No products yet.</td></tr>`;
    }

    document.getElementById("productRows").innerHTML = rows;
    document.getElementById("cartRows").innerHTML = cartRows;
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
// TASK 1: display a welcome message for the customer
// =====================================================================
async function showWelcome() {
  let name = document.getElementById("customerName").value;
  if (name === "") {
    name = "Customer"; // no name typed, so we say "Welcome Customer!"
  }

  try {
    // encodeURIComponent makes the text safe for a URL (for example a space in "Ravi Kumar")
    const response = await fetch(`${API_URL}/welcome/${encodeURIComponent(name)}`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("welcomeMessage", data.message, true);
      return;
    }

    showMessage("welcomeMessage", data.message, false);
  } catch (error) {
    showMessage("welcomeMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 2: calculate the total purchase amount
// =====================================================================
async function calculateTotal() {
  // Make an array of the products the customer wants (quantity more than 0)
  const items = [];
  for (const product of products) {
    const quantity = Number(document.getElementById(`qty-${product._id}`).value);
    if (quantity > 0) {
      items.push({ name: product.name, price: product.price, quantity: quantity });
    }
  }

  try {
    const response = await fetch(`${API_URL}/total`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: items })
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage("totalMessage", data.message, true);
      return;
    }

    showMessage("totalMessage", `Total purchase amount: ₹ ${data.total}`, false);
  } catch (error) {
    showMessage("totalMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 3 + TASK 4: show the categories array
// It is loaded again after every add / update / delete,
// so new categories appear and removed ones disappear by themselves.
// =====================================================================
async function loadCategories() {
  try {
    const response = await fetch(`${API_URL}/categories`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("categoryMessage", data.message, true);
      return;
    }

    // data is an object like { categories: ["Fruits", "Dairy"], count: 2 }
    document.getElementById("categoryCount").textContent = data.count;
    // JSON.stringify shows the array exactly like we write it in JavaScript
    document.getElementById("categoryArray").textContent = JSON.stringify(data.categories);

    let items = "";
    data.categories.forEach(function (category) {
      items += `<li>${category}</li>`;
    });
    document.getElementById("categoryList").innerHTML = items;
  } catch (error) {
    showMessage("categoryMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 5: search a category and show its position
// =====================================================================
async function searchCategory() {
  const name = document.getElementById("searchName").value;
  if (name === "") {
    showMessage("searchMessage", "Type a category name to search", true);
    return;
  }

  try {
    const response = await fetch(`${API_URL}/search-category/${encodeURIComponent(name)}`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("searchMessage", data.message, true); // not found -> red
      return;
    }

    showMessage("searchMessage", data.message, false); // found -> green
  } catch (error) {
    showMessage("searchMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
