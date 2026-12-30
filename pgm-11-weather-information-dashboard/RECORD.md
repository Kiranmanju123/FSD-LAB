# Lab Record – Program 11: Weather Information Dashboard

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Weather Information Dashboard using REST API**

A travel agency wants to provide tourists with up-to-date weather information before they plan their trips.

**Task:** Develop a web application that allows users to search for any city and displays current weather
conditions using a public weather API.

---

## 2. Database Design

**Database:** `weather`   **Collection:** `cities` (the cities a tourist wants to visit)

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `name` | String | required |
| `note` | String | default "" |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD | POST | `/api/cities` | save a city |
| CRUD | GET | `/api/cities` | get all saved cities |
| CRUD | PUT | `/api/cities/:id` | update a city |
| CRUD | DELETE | `/api/cities/:id` | delete a city |
| Weather | GET | `/api/weather/:city` | current weather of any city |

**Public API used (free, no key):** `https://wttr.in/Mysuru?format=j1` – gives the current weather of the city as JSON.

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +-------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB           |
 | script.js  | <------- | Express (port 5011)  | <------- | weather.cities    |
 +------------+   JSON   +----------------------+          +-------------------+
                             |  fetch    ^  JSON
                             v           |
                         +----------------------+
                         | PUBLIC API           |
                         | wttr.in (weather)    |
                         +----------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|                WEATHER INFORMATION DASHBOARD                 |
+--------------------------------------------------------------+
| Add City [CRUD]                                              |
|     City Name [        ]  Travel Note [       ]  (Save City) |
| All Cities [CRUD]                                            |
|     # | City Name | Travel Note | Edit | Delete | Weather    |
| Current Weather [Task]                                       |
|     City [ Mysore         ]   (Get Weather)                  |
|     Current weather in Mysore, India                         |
|     [ 24 C ]    [ Cloudy ]  [ 70 % ]  [ 8 km/h ]             |
|     Temperature  Condition   Humidity   Wind                 |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/weather";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const citySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    note: { type: String, default: "" }
  },
  { timestamps: true }
);

const City = mongoose.model("City", citySchema);

module.exports = { connectDB, City };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5011;`

### 6c. `backend/api.js`
```js
const express = require("express");
const { City } = require("./db/schema");

const router = express.Router();

router.post("/api/cities", async function (req, res) {
  try {
    const city = await City.create(req.body);
    res.status(201).json({ message: `City "${city.name}" saved`, city: city });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/cities", async function (req, res) {
  try {
    const cities = await City.find();
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/cities/:id", async function (req, res) {
  try {
    const city = await City.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "City updated", city: city });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/cities/:id", async function (req, res) {
  try {
    await City.findByIdAndDelete(req.params.id);
    res.json({ message: "City deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/weather/:city", async function (req, res) {
  try {
    const city = req.params.city;
    const response = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);

    if (!response.ok) {
      res.status(404).json({ message: `City "${city}" not found, or the weather service is busy` });
    } else {
      const data = await response.json();
      const current = data.current_condition[0];

      res.json({
        city: city,
        country: data.nearest_area[0].country[0].value,
        temperature: current.temp_C,
        humidity: current.humidity,
        windSpeed: current.windspeedKmph,
        condition: current.weatherDesc[0].value
      });
    }
  } catch (error) {
    res.status(500).json({ message: "Could not get the weather. Check the internet and try again." });
  }
});

module.exports = router;
```

---

## 7. Output (left page)

(The weather numbers are an example. Write the numbers you see on your own page.)

| Input | Output |
|-------|--------|
| Add Mysuru (Visit the palace), Goa (Beach holiday) | City "Mysuru" saved, City "Goa" saved |
| Search `Mysore` | Current weather in Mysore, India: 24 °C, Cloudy, 70 %, 8 km/h |
| Search `Hassan, Karnataka` | Current weather in Hassan, Karnataka, India |
| Click **Weather** for Goa | Current weather in Goa, India |
| Search `xyzabcq` | City "xyzabcq" not found, or the weather service is busy |

---

## 8. Result

The Weather Information Dashboard was developed using Node.js, Express.js and MongoDB. Any city can be searched,
and its current weather is displayed successfully using a public REST API.
