/*
  APIs used in this program  (Task 3: build Express APIs)

  CRUD  (Task 2)
    POST   /api/dishes                    -> add a new dish
    GET    /api/dishes                    -> get all dishes
    PUT    /api/dishes/:id                -> update a dish           (for example, its price)
    DELETE /api/dishes/:id                -> remove a dish

  Tasks
    GET    /api/menu                      -> Task 4: the updated menu (only available dishes, latest change first)

  Task 1 (MongoDB schema) is in db/schema.js.
*/

const express = require("express");
const { Dish } = require("./db/schema");

const router = express.Router();

router.post("/api/dishes", async function (req, res) {
  try {
    const dish = await Dish.create(req.body);
    res.status(201).json({ message: `Dish "${dish.name}" added`, dish: dish });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/dishes", async function (req, res) {
  try {
    const dishes = await Dish.find();
    res.json(dishes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/dishes/:id", async function (req, res) {
  try {
    const dish = await Dish.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Dish updated", dish: dish });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/dishes/:id", async function (req, res) {
  try {
    await Dish.findByIdAndDelete(req.params.id);
    res.json({ message: "Dish removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/menu", async function (req, res) {
  try {
    const menu = await Dish.find({ available: true }).sort({ updatedAt: -1 });
    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
