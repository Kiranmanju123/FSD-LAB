/*
  APIs used in this program

  CRUD  (the saved cities)
    POST   /api/cities                    -> save a city
    GET    /api/cities                    -> get all saved cities
    PUT    /api/cities/:id                -> update a city
    DELETE /api/cities/:id                -> delete a city

  Task
    GET    /api/weather/:city             -> current weather of any city

  /api/weather/:city calls 2 free public APIs (no account and no key needed):
    1. https://nominatim.openstreetmap.org  -> finds the city (latitude, longitude, country)
    2. https://api.open-meteo.com           -> gives the current weather of that place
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
