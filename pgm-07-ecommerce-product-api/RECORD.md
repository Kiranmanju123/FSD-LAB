# Lab Record – Program 7: E-Commerce Product API

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**E-Commerce Product API**

An online retail company wants to build a backend service to manage its product catalog. The system should
provide APIs for adding, updating, retrieving, and deleting products.

**Tasks:** 1. Create Express server. 2. Implement CRUD APIs. 3. Validate requests.
4. Log API activity. 5. Test APIs using JSON data.

---

## 2. Database Design

**Database:** `ecommerce`   **Collection:** `products`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `name` | String | required |
| `category` | String | required |
| `price` | Number | required, more than 0 |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design

| Method | URL | What it does | Validation (Task 3) |
|--------|-----|--------------|---------------------|
| POST | `/api/products` | add a product | name, category, price > 0 |
| GET | `/api/products` | get all products | – |
| PUT | `/api/products/:id` | update a product | name, category, price > 0 |
| DELETE | `/api/products/:id` | delete a product | – |

**Log (Task 4):** `router.use("/api", ...)` prints the time, method and URL of every API call.

---

## 4. Architecture (left page)

```
 FRONTEND / POSTMAN          BACKEND                       DATABASE
 +------------+   JSON   +----------------------+ Mongoose +--------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB            |
 | script.js  | <------- | log -> check -> save | <------- | ecommerce.products |
 | or Postman |   JSON   | Express (port 5007)  |          |                    |
 +------------+          +----------------------+          +--------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|                   E-COMMERCE PRODUCT API                     |
+--------------------------------------------------------------+
| Add Product [CRUD][Task 2][Task 3]                           |
|     Name [       ]  Category [       ]  Price [     ] (Save) |
| All Products [CRUD][Task 2]                                  |
|     # | Id | Name | Category | Price | Edit | Delete         |
| Express Server and API Log [Task 1][Task 4]                  |
|     10:30:42 am  POST  /api/products                         |
| Test the APIs using JSON Data [Task 5]                       |
|     Method [POST v]  Product Id [        ]  JSON [       ]   |
|     (Send)   Status 201: OK   { "message": ... }             |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/ecommerce";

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

### 6b. `backend/server.js` (Task 1)
```js
const express = require("express");
const cors = require("cors");
const path = require("path");
const { connectDB } = require("./db/schema");
const apiRoutes = require("./api");

const app = express();
const PORT = 5007;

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

### 6c. `backend/api.js` (Tasks 2, 3, 4)
```js
const express = require("express");
const { Product } = require("./db/schema");

const router = express.Router();

router.use("/api", function (req, res, next) {
  const time = new Date().toLocaleTimeString();
  console.log(`${time}  ${req.method}  ${req.originalUrl}`);
  next();
});

router.post("/api/products", async function (req, res) {
  try {
    if (!req.body.name) {
      res.status(400).json({ message: "Name is required" });
    } else if (!req.body.category) {
      res.status(400).json({ message: "Category is required" });
    } else if (!(req.body.price > 0)) {
      res.status(400).json({ message: "Price must be a number more than 0" });
    } else {
      const product = await Product.create(req.body);
      res.status(201).json({ message: `Product "${product.name}" added`, product: product });
    }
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
    if (!req.body.name) {
      res.status(400).json({ message: "Name is required" });
    } else if (!req.body.category) {
      res.status(400).json({ message: "Category is required" });
    } else if (!(req.body.price > 0)) {
      res.status(400).json({ message: "Price must be a number more than 0" });
    } else {
      const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      res.json({ message: "Product updated", product: product });
    }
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

module.exports = router;
```

---

## 7. Output (left page)

**Task 5 – tested in Postman with JSON data**

| Request | JSON data | Status and reply |
|---------|-----------|------------------|
| POST `/api/products` | `{ "name": "Laptop", "category": "Electronics", "price": 50000 }` | 201 – Product "Laptop" added |
| POST `/api/products` | `{ "category": "Electronics", "price": 50000 }` | 400 – Name is required |
| POST `/api/products` | `{ "name": "Laptop", "category": "Electronics", "price": -5 }` | 400 – Price must be a number more than 0 |
| GET `/api/products` | – | 200 – list of products |
| PUT `/api/products/:id` | `{ "name": "Gaming Laptop", "category": "Electronics", "price": 75000 }` | 200 – Product updated |
| DELETE `/api/products/:id` | – | 200 – Product deleted |

**Task 4 – log in the terminal**
```
10:30:15 am  GET  /api/products
10:30:42 am  POST  /api/products
```

---

## 8. Result

The E-Commerce Product API was developed using Node.js, Express.js and MongoDB. The CRUD APIs were created,
requests were validated, API activity was logged, and all the APIs were tested successfully using JSON data.
