/*
  APIs used in this program

  CRUD  (the saved cities)
    POST   /api/cities                    -> save a city
    GET    /api/cities                    -> get all saved cities
    PUT    /api/cities/:id                -> update a city
    DELETE /api/cities/:id                -> delete a city

  Task
    GET    /api/weather/:city             -> current weather of any city

  /api/weather/:city calls a free public API (no account and no key needed):
    https://wttr.in/Mysuru?format=j1      -> the weather of Mysuru as JSON
*/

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
