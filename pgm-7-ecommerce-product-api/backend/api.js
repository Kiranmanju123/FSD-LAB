/*
  APIs used in this program

  CRUD  (Task 2)
    POST   /api/products                  -> add a product          (Task 3: the data is checked first)
    GET    /api/products                  -> get all products
    PUT    /api/products/:id              -> update a product       (Task 3: the data is checked first)
    DELETE /api/products/:id              -> delete a product

  Tasks
    router.use("/api", ...)               -> Task 4: print every API call in the terminal

  Task 1 (Express server) is in server.js.
  Task 5 (test the APIs using JSON data) is done with Postman, or with the last card on the page.
*/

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
