# FSD Lab – Program 4
## Smart Photo Gallery Website

**Scenario:** A professional photographer wants an interactive online portfolio where visitors can browse
photographs, view image information, and interact with gallery elements through mouse and keyboard events.

First we build simple **CRUD** (Create, Read, Update, Delete) for **photos**. Then we add the **tasks**.

| # | Task | API | On the page |
|---|------|-----|-------------|
| 1 | Create gallery controls | – (browser) | **◀ Previous**, **❤ Like**, **Next ▶** buttons and the small photos |
| 2 | Implement click events | `PUT /api/like/:id` | click a button or a small photo (Like → likes + 1) |
| 3 | Add hover effects | – (browser) | mouse over a small photo → it grows, its title is shown |
| 4 | Capture keyboard actions | – (browser) | ← → move, L likes, the key is shown |
| 5 | Update image information dynamically | `PUT /api/view/:id` | **Image Information** box changes for every photo (views + 1) |

Tasks 1, 3 and 4 happen only in the browser (`frontend/script.js`), so they need no API.

---

## 1. Folder structure (the same in all the programs)

```
pgm-04-smart-photo-gallery/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + Photo schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs: CRUD first, then the tasks
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── images/            -> 5 sample photos (mountain, beach, city, forest, sunset)
│   ├── index.html         -> the page (form, table, gallery, image information)
│   └── script.js          -> calls the APIs using fetch() + mouse and keyboard events
├── .gitignore             -> tells Git not to upload node_modules
├── RECORD.md              -> what to write in the lab record
└── README.md              -> this file
```

This is the only program with an extra folder: `frontend/images` holds the photos.

| Want to understand... | Read |
|-----------------------|------|
| the database (schema, fields, sample document) | [backend/db/README.md](backend/db/README.md) |
| the APIs | [backend/README.md](backend/README.md) |
| what to write in the record book | [RECORD.md](RECORD.md) |

## 2. How the parts talk to each other

```
 Browser                  Backend                     Database
 ──────────               ─────────────────           ──────────────────
 index.html               server.js + api.js          MongoDB
 script.js  ──fetch()──>  Express API  ──Photo──────> gallery.photos
            <──JSON─────               <────────────  (1 document per photo)
```

## 3. APIs

| | Method | URL | What it does |
|-|--------|-----|--------------|
| **CRUD** | `POST` | `/api/photos` | add a photo |
| | `GET` | `/api/photos` | get all photos (the gallery shows them) |
| | `PUT` | `/api/photos/:id` | update a photo |
| | `DELETE` | `/api/photos/:id` | delete a photo |
| **Tasks** | `PUT` | `/api/like/:id` | likes + 1 (Task 2) |
| | `PUT` | `/api/view/:id` | views + 1, send the new information (Task 5) |

## 4. Database – one collection

Database `gallery`, collection `photos`, one document per photo:
```js
{ title: "Snowy Mountain", description: "Sunrise over the mountain peaks",
  imageUrl: "images/mountain.svg", likes: 0, views: 0, createdAt: ..., updatedAt: ... }
```
The collection starts **empty**. Students add photos from the page.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-04-smart-photo-gallery` folder.

**Step 1 – go into the backend folder**
```bash
cd backend
```

**Step 2 – install the packages** (only the first time; this creates `backend/node_modules`)
```bash
npm install --registry=https://registry.npmjs.org/
```

**Step 3 – start the server**
```bash
npm start
```
You should see:
```
Connected to MongoDB -> mongodb://127.0.0.1:27017/gallery
Server is running. Open http://localhost:5004 in your browser
```

**Step 4 – open http://localhost:5004 in the browser.** To stop the server, press `Ctrl + C`.

---

## 6. Try these in class

**First the CRUD**

1. **Create** – add these 5 photos (choose the image from the list):

   | Title | Description | Image |
   |-------|-------------|-------|
   | Snowy Mountain | Sunrise over the mountain peaks | Mountain |
   | Quiet Beach | Waves in the evening | Beach |
   | City at Night | Lights of the tall buildings | City |
   | Green Forest | Tall pine trees after the rain | Forest |
   | Golden Sunset | The sun going down behind the hills | Sunset |

2. Click **Save Photo** with an empty form → red error from the schema (`Path title is required` ...).
3. **Read** – the table and the gallery show the 5 photos.
4. **Update** – **Edit** Quiet Beach → title `Golden Beach` → **Update Photo**.
5. **Delete** – click **Delete** on a photo → **OK** → it is removed. (Add it back for the next steps.)

**Then the tasks**

6. **Task 1** – use **◀ Previous** and **Next ▶**. After the last photo, Next goes back to the first.
7. **Task 2** – click the small **City** photo → *City at Night* opens. Click **❤ Like** → *You liked "City at Night"*, likes 1.
8. **Task 3** – move the mouse over a small photo → it grows with a yellow border, and its title is shown.
9. **Task 4** – press → and ← on the keyboard to move, **L** to like. The page shows *You pressed: ArrowRight*.
   (While you type in the form, the keys do not move the gallery.)
10. **Task 5** – every time a photo opens, the **Image Information** box changes and **Views** goes up by 1.

See the data in MongoDB: `mongosh` → `use gallery` → `db.photos.find()`

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5004` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| A photo does not show | the image file is not in `frontend/images` | choose an image from the list |

**Add your own photo:** copy a `.jpg` file into `frontend/images` (for example `lake.jpg`) and add
`<option value="images/lake.jpg">Lake</option>` to the Image list in `index.html`.

## 8. Viva questions

1. What does CRUD stand for? Which HTTP method is used for each?
2. What is an event? Name the events used here (`click`, `mouseover`, `mouseout`, `keydown`).
3. What is the difference between the CSS `:hover` effect and the `onmouseover` event?
4. What does `event.key` give us? What is it for the right arrow key?
5. Why do we ignore keys while the user is typing in a form box?
6. How does `nextPhoto()` go back to the first photo after the last one?
7. What does `photo.likes = photo.likes + 1` followed by `save()` do?
8. What is `default: 0` in the schema?
