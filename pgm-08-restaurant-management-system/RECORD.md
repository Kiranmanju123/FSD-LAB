# Lab Record – Program 8: Restaurant Management System

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Restaurant Management System**

A restaurant chain plans to modernize its operations by managing menu items digitally. The application should
allow staff to add new dishes, update prices, remove unavailable items, and display the latest menu.

**Tasks:** 1. Design MongoDB schema. 2. Perform CRUD operations. 3. Build Express APIs.
4. Display updated menu data.

---

## 2. Database Design (Task 1)

**Database:** `restaurant`   **Collection:** `dishes`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `name` | String | required |
| `category` | String | required, enum: Starter / Main Course / Dessert / Drinks |
| `price` | Number | required, min 1 |
| `available` | Boolean | default true |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design (Task 3)

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD, 2 | POST | `/api/dishes` | add a new dish |
| CRUD, 2 | GET | `/api/dishes` | get all dishes |
| CRUD, 2 | PUT | `/api/dishes/:id` | update a dish (e.g. its price) |
| CRUD, 2 | DELETE | `/api/dishes/:id` | remove a dish |
| 4 | GET | `/api/menu` | updated menu: only available dishes, latest change first |

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +-------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB           |
 | script.js  | <------- | Express (port 5008)  | <------- | restaurant.dishes |
 +------------+   JSON   +----------------------+          +-------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|                RESTAURANT MANAGEMENT SYSTEM                  |
+--------------------------------------------------------------+
| Add Dish [CRUD][Task 2]   Dish Name [        ]               |
|     Category [v]   Price [     ]   Available [Yes v]  (Save) |
| All Dishes [CRUD][Task 2]                                    |
|     # | Dish Name | Category | Price | Available | Edit | Del|
| MongoDB Schema and Express APIs [Task 1][Task 3]             |
|     Method | URL | What it does                              |
| Today's Menu [Task 4]                                        |
|     Dish Name | Category | Price | Last Updated              |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js` (Task 1)
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/restaurant";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const dishSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true, enum: ["Starter", "Main Course", "Dessert", "Drinks"] },
    price: { type: Number, required: true, min: 1 },
    available: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const Dish = mongoose.model("Dish", dishSchema);

module.exports = { connectDB, Dish };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5008;`

### 6c. `backend/api.js` (Tasks 2, 3, 4)
```js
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
```

---

## 7. Output (left page)

| Input | Output |
|-------|--------|
| Add Veg Soup (90), Masala Dosa (80), Gulab Jamun (60), Mango Juice (70, not available) | Dish "Veg Soup" added ... (4 dishes) |
| Save with the price -5 | Error: price is less than minimum allowed value (1) |
| Task 4: Today's Menu | Gulab Jamun, Masala Dosa, Veg Soup (Mango Juice is not shown) |
| Update Masala Dosa: price 95 | Dish updated – it is now first on the menu with price 95 |
| Update Veg Soup: Available = No | it is no longer on the menu |
| Delete Gulab Jamun | Dish removed |

---

## 8. Result

The Restaurant Management System was developed using Node.js, Express.js and MongoDB. The schema was designed,
CRUD operations were done on dishes, the Express APIs were built, and the updated menu was displayed successfully.
