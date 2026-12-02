# Lab Record – Program 4: Smart Photo Gallery Website

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Smart Photo Gallery Website**

A professional photographer wants an interactive online portfolio where visitors can browse photographs,
view image information, and interact with gallery elements through mouse and keyboard events.

**Tasks:** 1. Create gallery controls. 2. Implement click events. 3. Add hover effects.
4. Capture keyboard actions. 5. Update image information dynamically.

---

## 2. Database Design

**Database:** `gallery`   **Collection:** `photos`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `title` | String | required |
| `description` | String | required |
| `imageUrl` | String | required (e.g. `images/mountain.svg`) |
| `likes` | Number | default 0 |
| `views` | Number | default 0 |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD | POST | `/api/photos` | add a photo |
| CRUD, 1 | GET | `/api/photos` | get all photos (the gallery shows them) |
| CRUD | PUT | `/api/photos/:id` | update a photo |
| CRUD | DELETE | `/api/photos/:id` | delete a photo |
| 2 | PUT | `/api/like/:id` | likes + 1 (click on Like) |
| 5 | PUT | `/api/view/:id` | views + 1 when a photo is opened |

| Task | Done in the browser with |
|------|--------------------------|
| 1 | Previous / Like / Next buttons and small photos |
| 2 | `onclick` |
| 3 | CSS `:hover` + `onmouseover` / `onmouseout` |
| 4 | `document.addEventListener("keydown", ...)` and `event.key` |

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +-------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB           |
 | script.js  | <------- | Express (port 5004)  | <------- | gallery.photos    |
 | images/    |   JSON   +----------------------+          +-------------------+
 +------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|                    SMART PHOTO GALLERY                       |
+--------------------------------------------------------------+
| Add Photo [CRUD]   Title [    ] Description [    ] Image [v] |
| All Photos [CRUD]  # | Photo | Title | Likes | Views | E | x |
| Photo Gallery [Task 1][Task 2][Task 3][Task 4]               |
|        +--------------------------------+                    |
|        |           BIG PHOTO            |                    |
|        +--------------------------------+                    |
|        (< Previous)   (Like)   (Next >)                      |
|        [small] [small] [small] [small] [small]               |
|        Mouse is over: ...     You pressed: ArrowRight        |
| Image Information [Task 5]  Title | Likes | Views | 2 of 5   |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/gallery";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const photoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    imageUrl: { type: String, required: true },
    likes: { type: Number, default: 0 },
    views: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Photo = mongoose.model("Photo", photoSchema);

module.exports = { connectDB, Photo };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5004;`

### 6c. `backend/api.js`
```js
const express = require("express");
const { Photo } = require("./db/schema");

const router = express.Router();

router.post("/api/photos", async function (req, res) {
  try {
    const photo = await Photo.create(req.body);
    res.status(201).json({ message: `Photo "${photo.title}" added`, photo: photo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/photos", async function (req, res) {
  try {
    const photos = await Photo.find();
    res.json(photos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/photos/:id", async function (req, res) {
  try {
    const photo = await Photo.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Photo updated", photo: photo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/photos/:id", async function (req, res) {
  try {
    await Photo.findByIdAndDelete(req.params.id);
    res.json({ message: "Photo deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/like/:id", async function (req, res) {
  try {
    const photo = await Photo.findById(req.params.id);
    photo.likes = photo.likes + 1;
    await photo.save();
    res.json({ message: `You liked "${photo.title}"`, photo: photo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/view/:id", async function (req, res) {
  try {
    const photo = await Photo.findById(req.params.id);
    photo.views = photo.views + 1;
    await photo.save();
    res.json({ photo: photo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
```

### 6d. Mouse and keyboard events (Tasks 3, 4) – from `frontend/script.js`
```js
function hoverPhoto(index) {
  document.getElementById("hoverText").textContent = `Mouse is over: ${photos[index].title}`;
}

function hoverOut() {
  document.getElementById("hoverText").textContent = "Task 3: move the mouse over a small photo.";
}

document.addEventListener("keydown", function (event) {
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
```

---

## 7. Output (left page)

| Input | Output |
|-------|--------|
| Add 5 photos (Mountain, Beach, City, Forest, Sunset) | Photo "Snowy Mountain" added ... (5 photos) |
| Task 1: Next on the last photo | goes back to photo 1 of 5 |
| Task 2: click the small City photo, then Like | City at Night opens – You liked "City at Night" (likes 1) |
| Task 3: mouse over a small photo | it grows – Mouse is over: Golden Sunset |
| Task 4: press → and L | You pressed: ArrowRight – next photo / like |
| Task 5: open a photo | Image Information changes, Views + 1 |

---

## 8. Result

The Smart Photo Gallery Website was developed using Node.js, Express.js and MongoDB. CRUD operations were
done on photos, and all five tasks were executed successfully using click, hover and keyboard events.
