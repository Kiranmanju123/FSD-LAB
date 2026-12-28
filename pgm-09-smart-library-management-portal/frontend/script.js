// =====================================================================
//  frontend/script.js   –   Program 9: Smart Library Management Portal
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   --------------------------
//    loadBooks()          Read        GET           /api/books
//    createBook()         Create      POST          /api/books          (Task 2)
//    updateBook()         Update      PUT           /api/books/:id      (Task 3)
//    deleteBook(id)       Delete      DELETE        /api/books/:id      (Task 4)
//    searchBooks()        Task 2      GET           /api/search/:text
//    loadInventory()      Task 5      GET           /api/inventory
//
//  Task 1 (book management module) is the 4 CRUD functions above.
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5009)
const API_URL = "http://localhost:5009/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All books from the last loadBooks() call. The Edit button uses it to fill the form.
let books = [];

// Are we ADDING a new book or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the book with this id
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

// Helper: empty the form (Status goes back to "Available")
function clearForm() {
  document.getElementById("title").value = "";
  document.getElementById("author").value = "";
  document.getElementById("category").value = "";
  document.getElementById("status").value = "Available";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadBooks();
  searchBooks();
  loadInventory();
}

// =====================================================================
// READ: load all books and show them in the table
// =====================================================================
async function loadBooks() {
  try {
    const response = await fetch(`${API_URL}/books`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    books = data; // keep them for the Edit button

    // Build one table row (<tr>) for each book
    let rows = "";
    data.forEach(function (book, index) {
      let statusClass = "red-text";
      if (book.status === "Available") {
        statusClass = "green-text";
      }

      rows += `
        <tr>
          <td>${index + 1}</td>
          <td>${book.title}</td>
          <td>${book.author}</td>
          <td>${book.category}</td>
          <td><span class="${statusClass}">${book.status}</span></td>
          <td>
            <button class="edit" onclick="editBook('${book._id}')">Edit</button>
            <button class="delete" onclick="deleteBook('${book._id}')">Delete</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="6">No books yet. Add one using the form above.</td></tr>`;
    }

    document.getElementById("bookRows").innerHTML = rows;
    document.getElementById("bookCount").textContent = data.length;
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function saveBook() {
  if (editingId === null) {
    createBook();
  } else {
    updateBook();
  }
}

// =====================================================================
// CREATE: send the new book to the server   (Task 2)
// =====================================================================
async function createBook() {
  // Read what the user typed in the form, into one object
  const book = {
    title: document.getElementById("title").value,
    author: document.getElementById("author").value,
    category: document.getElementById("category").value,
    status: document.getElementById("status").value
  };

  try {
    const response = await fetch(`${API_URL}/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(book) // convert the JS object into JSON text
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
// The Edit button calls this. It puts the book's values in the form.
// (No API call: the book is already in our "books" array.)
// =====================================================================
function editBook(id) {
  // find() gives the first book in the array whose _id is this id
  const book = books.find(function (item) {
    return item._id === id;
  });

  document.getElementById("title").value = book.title;
  document.getElementById("author").value = book.author;
  document.getElementById("category").value = book.category;
  document.getElementById("status").value = book.status;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit Book";
  document.getElementById("saveButton").textContent = "Update Book";
  document.getElementById("cancelButton").style.display = "inline-block";
  showMessage("formMessage", `Editing "${book.title}". Change the details and click Update Book.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the book we are editing   (Task 3)
// =====================================================================
async function updateBook() {
  // Read what the user typed in the form, into one object
  const book = {
    title: document.getElementById("title").value,
    author: document.getElementById("author").value,
    category: document.getElementById("category").value,
    status: document.getElementById("status").value
  };

  try {
    const response = await fetch(`${API_URL}/books/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(book)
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
  document.getElementById("formTitle").textContent = "Add Book";
  document.getElementById("saveButton").textContent = "Save Book";
  document.getElementById("cancelButton").style.display = "none";
  document.getElementById("formMessage").className = "";
  document.getElementById("formMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this   (Task 4)
// =====================================================================
async function deleteBook(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this book?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/books/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);

    // If the deleted book was open in the form, reset the form
    if (editingId === id) {
      cancelEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 2: search books instantly
// The search box has oninput="searchBooks()", so this runs after every letter.
// =====================================================================
async function searchBooks() {
  const text = document.getElementById("searchText").value;
  if (text === "") {
    document.getElementById("searchRows").innerHTML = `<tr><td colspan="4">Type something in the box above.</td></tr>`;
    return;
  }

  try {
    // encodeURIComponent makes the text safe for a URL (for example a space)
    const response = await fetch(`${API_URL}/search/${encodeURIComponent(text)}`);
    const data = await response.json();

    if (!response.ok) {
      showMessage("searchMessage", data.message, true);
      return;
    }

    // The user typed more letters while we were waiting? Then this answer is old, so skip it.
    if (text !== document.getElementById("searchText").value) {
      return;
    }

    // Build one table row (<tr>) for each book that was found
    let rows = "";
    data.forEach(function (book) {
      rows += `
        <tr>
          <td>${book.title}</td>
          <td>${book.author}</td>
          <td>${book.category}</td>
          <td>${book.status}</td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="4">No book found.</td></tr>`;
    }

    document.getElementById("searchRows").innerHTML = rows;
  } catch (error) {
    showMessage("searchMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 5: display the inventory status
// =====================================================================
async function loadInventory() {
  try {
    const response = await fetch(`${API_URL}/inventory`);
    const count = await response.json();

    if (!response.ok) {
      showMessage("inventoryMessage", count.message, true);
      return;
    }

    // count is an object like { total: 4, available: 3, issued: 1 }
    document.getElementById("totalCount").textContent = count.total;
    document.getElementById("availableCount").textContent = count.available;
    document.getElementById("issuedCount").textContent = count.issued;
  } catch (error) {
    showMessage("inventoryMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
