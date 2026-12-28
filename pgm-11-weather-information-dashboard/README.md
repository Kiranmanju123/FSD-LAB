# FSD Lab – Program 11
## Weather Information Dashboard using REST API

**Scenario:** A travel agency wants to provide tourists with up-to-date weather information before they plan
their trips.

First we build simple **CRUD** (Create, Read, Update, Delete) for **cities** (the places a tourist wants to
visit). Then we add the **task**.

| Task | API | On the page |
|------|-----|-------------|
| Search for any city | `GET /api/weather/:city` | the **City** box in the **Current Weather** card |
| Display its current weather using a public weather API | the same API | the 4 coloured boxes: temperature, condition, humidity, wind |

---

## 1. Folder structure (the same in all the programs)

```
pgm-11-weather-information-dashboard/
├── backend/
│   ├── db/
│   │   ├── schema.js      -> MongoDB connection + City schema/model
│   │   └── README.md      -> explains the database code
│   ├── server.js          -> server setup + start (same in all the programs, only PORT changes)
│   ├── api.js             -> all the APIs (the list of APIs is at the top)
│   ├── package.json       -> backend packages (express, mongoose, cors) + npm start
│   ├── package-lock.json
│   ├── node_modules/      -> created by "npm install"
│   └── README.md          -> explains every API
├── frontend/
│   ├── index.html         -> the page (form, table, current weather)
│   └── script.js          -> calls the APIs using fetch()
├── .gitignore             -> tells Git not to upload node_modules
├── RECORD.md              -> what to write in the lab record
└── README.md              -> this file
```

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
 script.js  ──fetch()──>  Express API  ──Mongoose───> weather.cities
            <──JSON─────               <────────────  (1 document per city)
```

**The new idea in this program:** our backend is not only a server. It also **calls other servers** on the internet:

```
 Browser         Our backend                      Free public APIs (internet)
 ─────────       ────────────────────────         ───────────────────────────────────────────
 "Mysuru"  ───>  GET /api/weather/Mysuru
                   1. where is this city?  ─────>  nominatim.openstreetmap.org
                      <──── latitude 12.3, longitude 76.6, India
                   2. weather of this place? ───>  api.open-meteo.com
                      <──── 24.5 °C, 70 %, ...
 boxes     <───  { city, country, temperature, humidity, windSpeed, condition }
```

## 3. APIs

| | Method | URL | What it does |
|-|--------|-----|--------------|
| **CRUD** | `POST` | `/api/cities` | save a city |
| | `GET` | `/api/cities` | get all saved cities |
| | `PUT` | `/api/cities/:id` | update a city |
| | `DELETE` | `/api/cities/:id` | delete a city |
| **Task** | `GET` | `/api/weather/:city` | current weather of any city |

**The 2 public APIs we use** (both are free, with **no account and no key**):

| Public API | What it gives us |
|------------|------------------|
| [Nominatim](https://nominatim.org) (OpenStreetMap) | the latitude, longitude and country of a city |
| [Open-Meteo](https://open-meteo.com) | the current weather of a latitude and longitude |

## 4. Database – one collection

Database `weather`, collection `cities`, one document per saved city:
```js
{ name: "Mysuru", note: "Visit the palace", createdAt: ..., updatedAt: ... }
```
The **weather** is **not** saved in MongoDB, because it changes all the time. We ask for it again every time.

The collection starts **empty**. Students add cities from the page.

---

## 5. How to run

MongoDB must be running. Open a terminal in the `pgm-11-weather-information-dashboard` folder.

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
Connected to MongoDB -> mongodb://127.0.0.1:27017/weather
Server is running. Open http://localhost:5011 in your browser
```

**Step 4 – open http://localhost:5011 in the browser.** To stop the server, press `Ctrl + C`.

---

> The **CRUD** works without the internet. The **weather** needs the internet.

## 6. Try these in class

**First the CRUD**

1. **Create** – add these 3 cities:

   | City Name | Travel Note |
   |-----------|-------------|
   | Mysuru | Visit the palace |
   | Goa | Beach holiday |
   | London | (leave empty) |

2. Click **Save City** with an empty form → red error from the schema (*Path `name` is required*).
3. **Read** – the table shows the 3 cities.
4. **Update** – **Edit** London → note `Summer trip` → **Update City**.
5. **Delete** – **Delete** London → **OK** → it is removed.

**Then the task**

6. Type `Bengaluru` → **Get Weather** → *Current weather in Bengaluru, India* and the 4 boxes.
   (The numbers are different every day. That is correct: it is the real weather.)
7. Type an old name, `Bangalore` or `Mysore` → it finds *Bengaluru* and *Mysuru*.
8. Type `xyzabcq` → red *City "xyzabcq" not found*.
9. In the table, click **Weather** for *Goa* → the page scrolls down and shows the weather of Goa.
10. **See the REST API:** open http://localhost:5011/api/weather/Goa → this is the JSON that our page uses.

See the data in MongoDB: `mongosh` → `use weather` → `db.cities.find()`

## 7. Common errors

| What you see | Why | Fix |
|--------------|-----|-----|
| `Could not connect to MongoDB ... ECONNREFUSED` | MongoDB is not running | Start MongoDB, then `npm start` again |
| `EADDRINUSE: address already in use :::5011` | server already running in another terminal | close it (`Ctrl + C`) |
| Page shows *Cannot connect to the server* | backend is not started | `cd backend`, then `npm start` |
| `Cannot find module 'express'` | packages not installed, or `npm start` run outside `backend` | `cd backend`, then `npm install --registry=https://registry.npmjs.org/` |
| `npm error ... Could not read package.json` | the terminal is not in the `backend` folder | `cd backend` first |
| *Could not get the weather. Check the internet ...* | no internet, or too many searches at the same moment | check the internet, wait a minute, try again |
| `fetch is not defined` in the terminal | Node.js is older than version 18 | use Node.js 18 or newer |
| The weather is from a different place | many places have the same name | type the state or country too: `Hassan, Karnataka` |

**For the teacher:** the free city search (Nominatim) allows about **1 search per second** from one internet
connection. If the whole class clicks at the same moment, some students will see the error above. Let them click
one after the other.

## 8. Viva questions

1. What is a REST API? What is JSON?
2. What is the difference between **our** API and a **public** API?
3. Why do we call two public APIs? What does each one give us?
4. Why do we need the latitude and longitude?
5. Why is the weather not saved in MongoDB?
6. What does `encodeURIComponent("New Delhi")` do?
7. Which status code do we send when the city is not found?
8. How does the code change a weather number (`weather_code`) into words like "Rain"?
