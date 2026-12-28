# Lab Record – Program 1: Online Grocery Store Inventory Management

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Online Grocery Store Inventory Management**

Fresh Mart Supermarket wants to digitize its inventory system. The store manager needs a web application
that can display available product categories, calculate customer purchase totals, and dynamically update
inventory categories as products are added or discontinued.

**Tasks:** 1. Display a welcome message for customers. 2. Calculate total purchase amount.
3. Manage product categories using arrays. 4. Add and remove categories dynamically.
5. Search for a category and display its position.

---

## 2. Database Design

**Database:** `grocery`   **Collection:** `products`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `name` | String | required |
| `category` | String | required |
| `price` | Number | required |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD | POST | `/api/products` | add a product |
| CRUD | GET | `/api/products` | get all products |
| CRUD | PUT | `/api/products/:id` | update a product |
| CRUD | DELETE | `/api/products/:id` | delete a product |
| 1 | GET | `/api/welcome/:name` | welcome message |
| 2 | POST | `/api/total` | total = sum of price × quantity |
| 3, 4 | GET | `/api/categories` | categories array made from the products |
| 5 | GET | `/api/search-category/:name` | position of a category (`indexOf` + 1) |

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +-------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB           |
 | script.js  | <------- | Express (port 5001)  | <------- | grocery.products  |
 +------------+   JSON   +----------------------+          +-------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|        FRESH MART - ONLINE GROCERY STORE INVENTORY           |
+--------------------------------------------------------------+
| Add Product [CRUD]   Name [     ] Category [     ] Price [  ] |
|                      (Save Product)                          |
| All Products [CRUD]  # | Name | Category | Price | Edit | Del |
| Welcome Message [Task 1]      Your Name [       ] (Show)      |
| Calculate Total [Task 2]      Product | Price | Quantity      |
| Categories [Task 3][Task 4]   ["Fruits","Dairy","Bakery"]     |
| Search a Category [Task 5]    Category [       ] (Search)     |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/grocery";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true }
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

module.exports = { connectDB, Product };
```

### 6b. `backend/server.js` (the same in all the programs – only the PORT changes)
```js
const express = require("express");
const cors = require("cors");
const path = require("path");
const { connectDB } = require("./db/schema");
const apiRoutes = require("./api");

const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "frontend")));
app.use(apiRoutes);

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, function () {
      console.log(`Server is running. Open http://localhost:${PORT} in your browser`);
    });
  } catch (error) {
    console.log("Could not connect to MongoDB:", error.message);
  }
}

startServer();
```

### 6c. `backend/api.js`
```js
const express = require("express");
const { Product } = require("./db/schema");

const router = express.Router();

router.post("/api/products", async function (req, res) {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ message: `Product "${product.name}" added`, product: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/products", async function (req, res) {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/products/:id", async function (req, res) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Product updated", product: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/products/:id", async function (req, res) {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/welcome/:name", async function (req, res) {
  try {
    const message = `Welcome ${req.params.name}! Happy shopping at Fresh Mart Supermarket.`;
    res.json({ message: message });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/api/total", async function (req, res) {
  try {
    const items = req.body.items;

    let total = 0;
    for (const item of items) {
      total = total + item.price * item.quantity;
    }

    res.json({ total: total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/categories", async function (req, res) {
  try {
    const products = await Product.find();

    const categories = [];
    for (const product of products) {
      if (categories.includes(product.category) === false) {
        categories.push(product.category);
      }
    }

    res.json({ categories: categories, count: categories.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/search-category/:name", async function (req, res) {
  try {
    const products = await Product.find();

    const categories = [];
    for (const product of products) {
      if (categories.includes(product.category) === false) {
        categories.push(product.category);
      }
    }

    const index = categories.indexOf(req.params.name);
    if (index === -1) {
      res.status(404).json({ message: `Category "${req.params.name}" not found` });
    } else {
      res.json({ message: `Category "${req.params.name}" is at position ${index + 1}`, position: index + 1 });
    }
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
| Add Apple (Fruits, 120), Milk (Dairy, 30), Bread (Bakery, 40), Banana (Fruits, 60) | Product "Apple" added ... (4 products) |
| Task 1: name = Ravi Kumar | Welcome Ravi Kumar! Happy shopping at Fresh Mart Supermarket. |
| Task 2: Apple × 2, Milk × 3 | Total purchase amount: ₹ 330 |
| Task 3: categories | ["Fruits","Dairy","Bakery"] – 3 categories |
| Task 4: add Tomato (Vegetables) / delete it | Vegetables added (4 categories) / removed (3) |
| Task 5: search Dairy / Toys | Category "Dairy" is at position 2 / Category "Toys" not found |

---

## 8. Result

The Online Grocery Store Inventory Management application was developed using Node.js, Express.js and
MongoDB. CRUD operations were done on products, and all five tasks were executed successfully using arrays.
