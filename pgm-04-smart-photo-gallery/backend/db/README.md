# backend/db folder – the database part

This folder has only **one file**: `schema.js`.
It tells our program **where** MongoDB is and **what shape** our data has.

---

## 1. One collection

```
Database:    gallery
Collection:  photos
Documents:   one document = one photo
```

The photo **file** itself is not in MongoDB. MongoDB only keeps its address (`imageUrl`).
The files are in `frontend/images`.

---

## 2. How one document looks inside MongoDB

```js
{
  _id: ObjectId("6b0c8d4e..."),                       // MongoDB adds this id itself
  title: "Snowy Mountain",
  description: "Sunrise over the mountain peaks",
  imageUrl: "images/mountain.svg",
  likes: 2,                                           // Task 2 adds 1 for every Like
  views: 5,                                           // Task 5 adds 1 every time the photo is opened
  createdAt: ISODate("2026-12-03T10:30:00Z"),         // added by { timestamps: true }
  updatedAt: ISODate("2026-12-03T10:35:00Z"),
  __v: 0                                              // version number, Mongoose adds it
}
```

---

## 3. The fields

| Field | Type | Rule | Example | Task |
|-------|------|------|---------|------|
| `title` | String | required | `"Snowy Mountain"` | 3, 5 |
| `description` | String | required | `"Sunrise over the mountain peaks"` | 5 |
| `imageUrl` | String | required | `"images/mountain.svg"` | 1 |
| `likes` | Number | default `0` | `2` | 2, 5 |
| `views` | Number | default `0` | `5` | 5 |
| `createdAt` | Date | automatic | – | – |
| `updatedAt` | Date | automatic | – | – |

---

## 4. The code, line by line

```js
const mongoose = require("mongoose");
```
Loads **Mongoose**, a package that lets us use MongoDB with normal JavaScript objects.

```js
const MONGO_URL = "mongodb://127.0.0.1:27017/gallery";
```

| Part | Meaning |
|------|---------|
| `127.0.0.1` | this computer (we use it instead of `localhost`, which sometimes fails with new Node versions) |
| `27017` | the port MongoDB runs on (default) |
| `gallery` | our database name. MongoDB creates it by itself the first time we save data |

```js
async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}
```
Connects to MongoDB. If MongoDB is not running, it shows an error after 5 seconds.

```js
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
```
The **schema** is the "shape" of one document.

| Word | Meaning |
|------|---------|
| `required: true` | this field must be given, or Mongoose will not save |
| `default: 0` | if no value is given, Mongoose puts 0. A new photo has 0 likes and 0 views |
| `{ timestamps: true }` | Mongoose adds `createdAt` and `updatedAt` |

```js
const Photo = mongoose.model("Photo", photoSchema);
```
The **model** is what we use in the code. Collection name: `"Photo"` → small letters + plural → **`photos`**.

| Function | What it does | Used in |
|----------|--------------|---------|
| `Photo.create({...})` | save a new photo | Create |
| `Photo.find()` | get all photos | Read (the gallery) |
| `Photo.findById(id)` | get one photo | Task 2, Task 5 |
| `photo.save()` | save the changes of one document | Task 2, Task 5 |
| `Photo.findByIdAndUpdate(id, {...})` | change one photo | Update |
| `Photo.findByIdAndDelete(id)` | remove one photo | Delete |

```js
module.exports = { connectDB, Photo };
```
Shares `connectDB` (used in `server.js`) and `Photo` (used in `api.js`).

---

## 5. Starting data

There is **no** starting data. The collection starts **empty**. Students add photos from the page.

## 6. See the data yourself

```bash
mongosh
```
```
use gallery
db.photos.find()
```
**Most liked first:** `db.photos.find().sort({ likes: -1 })`
**Remove all records:** `db.photos.deleteMany({})`
