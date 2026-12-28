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

**Public APIs used (free, no key):**
1. `nominatim.openstreetmap.org` – gives the latitude and longitude of the city.
2. `api.open-meteo.com` – gives the current weather of that latitude and longitude.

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
                         | PUBLIC APIs          |
                         | Nominatim (city)     |
                         | Open-Meteo (weather) |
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
|     City [ Bengaluru      ]   (Get Weather)                  |
|     Current weather in Bengaluru, India                      |
|     [ 24.5 C ]  [ Cloudy ]  [ 70 % ]  [ 8.2 km/h ]           |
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
    const city = encodeURIComponent(req.params.city);
    const placeUrl = `https://nominatim.openstreetmap.org/search?q=${city}&format=json&limit=1&addressdetails=1&accept-language=en&featureType=settlement`;
    const placeResponse = await fetch(placeUrl, { headers: { "User-Agent": "fsd-lab-weather-program" } });
    const places = await placeResponse.json();

    if (places.length === 0) {
      res.status(404).json({ message: `City "${req.params.city}" not found` });
    } else {
      const place = places[0];
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
      const weatherResponse = await fetch(weatherUrl);
      const weatherData = await weatherResponse.json();
      const current = weatherData.current;

      const code = current.weather_code;
      let condition = "";
      if (code === 0) {
        condition = "Clear sky";
      } else if (code <= 3) {
        condition = "Cloudy";
      } else if (code <= 48) {
        condition = "Fog";
      } else if (code <= 67) {
        condition = "Rain";
      } else if (code <= 77) {
        condition = "Snow";
      } else if (code <= 82) {
        condition = "Rain showers";
      } else if (code <= 86) {
        condition = "Snow showers";
      } else {
        condition = "Thunderstorm";
      }

      res.json({
        city: place.name,
        country: place.address.country,
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        condition: condition
      });
    }
  } catch (error) {
    res.status(500).json({ message: "Could not get the weather. Check the internet, wait a minute, and try again." });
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
| Search `Bengaluru` | Current weather in Bengaluru, India: 24.5 °C, Cloudy, 70 %, 8.2 km/h |
| Click **Weather** for Goa | Current weather in Goa, India |
| Search `xyzabcq` | City "xyzabcq" not found |

---

## 8. Result

The Weather Information Dashboard was developed using Node.js, Express.js and MongoDB. Any city can be searched,
and its current weather is displayed successfully using a public REST API.
