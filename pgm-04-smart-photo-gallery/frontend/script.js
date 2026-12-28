// =====================================================================
//  frontend/script.js   –   Program 4: Smart Photo Gallery
//  ---------------------------------------------------------------------
//  This file talks to our backend using fetch().
//
//    Function             What        HTTP method   URL
//    ------------------   ---------   -----------   -------------------
//    loadPhotos()         Read        GET           /api/photos
//    createPhoto()        Create      POST          /api/photos
//    updatePhoto()        Update      PUT           /api/photos/:id
//    deletePhoto(id)      Delete      DELETE        /api/photos/:id
//    previousPhoto(),
//    nextPhoto()          Task 1      (gallery controls)
//    likePhoto()          Task 2      PUT           /api/like/:id
//    hoverPhoto(),
//    hoverOut()           Task 3      (mouse over / mouse out)
//    keydown listener     Task 4      (keyboard)
//    openPhoto(index)     Task 5      PUT           /api/view/:id
//
//  Every function that calls the backend does the same 3 steps:
//    1. Call the backend API      (await fetch(...))
//    2. Read the JSON reply       (await response.json())
//    3. If response.ok is false -> show the error in RED
//       else                    -> show the result
// =====================================================================

// Address of our backend API (backend/server.js runs on port 5004)
const API_URL = "http://localhost:5004/api";

// This message is shown when fetch() cannot reach the server at all
const SERVER_DOWN = "Cannot connect to the server. Is it running? (npm start)";

// All photos from the last loadPhotos() call. The gallery and the Edit button use it.
let photos = [];

// Are we ADDING a new photo or EDITING an old one?
//   null          -> we are ADDING
//   "6b0c...."    -> we are EDITING the photo with this id
let editingId = null;

// Which photo is open in the gallery: 0 = the first photo, 1 = the second ...
let currentIndex = 0;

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
  document.getElementById("title").value = "";
  document.getElementById("description").value = "";
  document.getElementById("imageUrl").value = "";
}

// Helper: load every part of the page again (after every change)
function refreshPage() {
  loadPhotos();
}

// =====================================================================
// READ: load all photos, show them in the table and in the gallery
// =====================================================================
async function loadPhotos() {
  try {
    const response = await fetch(`${API_URL}/photos`); // GET is the default method
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }
    photos = data; // keep them for the gallery and the Edit button

    // Build one table row (<tr>) for each photo
    let rows = "";
    data.forEach(function (photo, index) {
      rows += `
        <tr>
          <td>${index + 1}</td>
          <td><img class="small-photo" src="${photo.imageUrl}" alt="${photo.title}"></td>
          <td>${photo.title}</td>
          <td>${photo.description}</td>
          <td>${photo.likes}</td>
          <td>${photo.views}</td>
          <td>
            <button class="edit" onclick="editPhoto('${photo._id}')">Edit</button>
            <button class="delete" onclick="deletePhoto('${photo._id}')">Delete</button>
          </td>
        </tr>`;
    });

    if (data.length === 0) {
      rows = `<tr><td colspan="7">No photos yet. Add one using the form above.</td></tr>`;
    }

    document.getElementById("photoRows").innerHTML = rows;
    document.getElementById("photoCount").textContent = data.length;

    // If the open photo was deleted, go back to the first photo
    if (currentIndex >= photos.length) {
      currentIndex = 0;
    }
    showGallery();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// The form button calls this. It decides: Create or Update?
// =====================================================================
function savePhoto() {
  if (editingId === null) {
    createPhoto();
  } else {
    updatePhoto();
  }
}

// =====================================================================
// CREATE: send the new photo to the server
// =====================================================================
async function createPhoto() {
  // Read what the user typed in the form, into one object
  const photo = {
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    imageUrl: document.getElementById("imageUrl").value
  };

  try {
    const response = await fetch(`${API_URL}/photos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }, // tell the server we are sending JSON
      body: JSON.stringify(photo) // convert the JS object into JSON text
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
// The Edit button calls this. It puts the photo's values in the form.
// (No API call: the photo is already in our "photos" array.)
// =====================================================================
function editPhoto(id) {
  // find() gives the first photo in the array whose _id is this id
  const photo = photos.find(function (item) {
    return item._id === id;
  });

  document.getElementById("title").value = photo.title;
  document.getElementById("description").value = photo.description;
  document.getElementById("imageUrl").value = photo.imageUrl;

  // Switch the form to "edit mode"
  editingId = id;
  document.getElementById("formTitle").textContent = "Edit Photo";
  document.getElementById("saveButton").textContent = "Update Photo";
  document.getElementById("cancelButton").style.display = "inline-block";
  showMessage("formMessage", `Editing "${photo.title}". Change the details and click Update Photo.`, false);

  window.scrollTo(0, 0); // scroll up to the form
}

// =====================================================================
// UPDATE: save the changes of the photo we are editing
// =====================================================================
async function updatePhoto() {
  // Read what the user typed in the form, into one object
  const photo = {
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    imageUrl: document.getElementById("imageUrl").value
  };

  try {
    const response = await fetch(`${API_URL}/photos/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(photo)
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
  document.getElementById("formTitle").textContent = "Add Photo";
  document.getElementById("saveButton").textContent = "Save Photo";
  document.getElementById("cancelButton").style.display = "none";
  document.getElementById("formMessage").className = "";
  document.getElementById("formMessage").textContent = "";
}

// =====================================================================
// DELETE: the Delete button calls this
// =====================================================================
async function deletePhoto(id) {
  // confirm() shows a popup with OK / Cancel. It returns true for OK.
  if (!confirm("Are you sure you want to delete this photo?")) {
    return; // user clicked Cancel, so do nothing
  }

  try {
    const response = await fetch(`${API_URL}/photos/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("listMessage", data.message, true);
      return;
    }

    showMessage("listMessage", data.message, false);

    // If the deleted photo was open in the form, reset the form
    if (editingId === id) {
      cancelEdit();
    }
    refreshPage();
  } catch (error) {
    showMessage("listMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// GALLERY: show the open photo, its small photos and its information
// (No API call: it uses the "photos" array.)
// =====================================================================
function showGallery() {
  const bigPhoto = document.getElementById("bigPhoto");

  // No photos: hide the big photo and empty the information box
  if (photos.length === 0) {
    bigPhoto.style.display = "none";
    document.getElementById("emptyGallery").style.display = "block";
    document.getElementById("thumbnails").innerHTML = "";
    document.getElementById("infoTitle").textContent = "–";
    document.getElementById("infoDescription").textContent = "–";
    document.getElementById("infoLikes").textContent = "–";
    document.getElementById("infoViews").textContent = "–";
    document.getElementById("infoPosition").textContent = "–";
    return;
  }

  // 1. The big photo
  const photo = photos[currentIndex];
  bigPhoto.src = photo.imageUrl;
  bigPhoto.alt = photo.title;
  bigPhoto.style.display = "inline";
  document.getElementById("emptyGallery").style.display = "none";

  // 2. The small photos. The open one gets the class "active" (green border).
  let thumbs = "";
  photos.forEach(function (item, index) {
    let className = "thumb";
    if (index === currentIndex) {
      className = "thumb active";
    }
    thumbs += `<img class="${className}" src="${item.imageUrl}" alt="${item.title}"
                    onclick="openPhoto(${index})"
                    onmouseover="hoverPhoto(${index})"
                    onmouseout="hoverOut()">`;
  });
  document.getElementById("thumbnails").innerHTML = thumbs;

  // 3. Task 5: the image information
  document.getElementById("infoTitle").textContent = photo.title;
  document.getElementById("infoDescription").textContent = photo.description;
  document.getElementById("infoLikes").textContent = `❤ ${photo.likes}`;
  document.getElementById("infoViews").textContent = `👁 ${photo.views}`;
  document.getElementById("infoPosition").textContent = `${currentIndex + 1} of ${photos.length}`;
}

// =====================================================================
// TASK 5 (and TASK 2): open a photo
// A click on a small photo, or the Previous / Next buttons, call this.
// The server adds 1 to "views" and the information box is updated.
// =====================================================================
async function openPhoto(index) {
  currentIndex = index;

  try {
    const response = await fetch(`${API_URL}/view/${photos[index]._id}`, { method: "PUT" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("galleryMessage", data.message, true);
      return;
    }

    refreshPage(); // load again, so the new view count shows everywhere
  } catch (error) {
    showMessage("galleryMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 1: gallery controls – Previous and Next
// =====================================================================
function nextPhoto() {
  if (photos.length === 0) {
    return; // no photos, nothing to do
  }
  if (currentIndex < photos.length - 1) {
    openPhoto(currentIndex + 1);
  } else {
    openPhoto(0); // after the last photo, go back to the first one
  }
}

function previousPhoto() {
  if (photos.length === 0) {
    return;
  }
  if (currentIndex > 0) {
    openPhoto(currentIndex - 1);
  } else {
    openPhoto(photos.length - 1); // before the first photo, go to the last one
  }
}

// =====================================================================
// TASK 2: click event on the Like button – the server adds 1 to "likes"
// =====================================================================
async function likePhoto() {
  if (photos.length === 0) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/like/${photos[currentIndex]._id}`, { method: "PUT" });
    const data = await response.json();

    if (!response.ok) {
      showMessage("galleryMessage", data.message, true);
      return;
    }

    showMessage("galleryMessage", data.message, false);
    refreshPage();
  } catch (error) {
    showMessage("galleryMessage", SERVER_DOWN, true);
  }
}

// =====================================================================
// TASK 3: hover effects
// The CSS (.thumb:hover) makes the small photo bigger.
// These two functions write the title of the photo under the mouse.
// =====================================================================
function hoverPhoto(index) {
  document.getElementById("hoverText").textContent = `Mouse is over: ${photos[index].title}`;
}

function hoverOut() {
  document.getElementById("hoverText").textContent = "Task 3: move the mouse over a small photo.";
}

// =====================================================================
// TASK 4: capture keyboard actions
// "keydown" happens every time a key is pressed anywhere on the page.
// =====================================================================
document.addEventListener("keydown", function (event) {
  // Do nothing while the user is typing in a form box
  const tag = event.target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    return;
  }

  document.getElementById("keyText").textContent = `You pressed: ${event.key}`;

  if (event.key === "ArrowRight") {
    nextPhoto();
  } else if (event.key === "ArrowLeft") {
    previousPhoto();
  } else if (event.key === "l" || event.key === "L") {
    likePhoto();
  }
});

// =====================================================================
// When the page opens, load everything once
// =====================================================================
refreshPage();
