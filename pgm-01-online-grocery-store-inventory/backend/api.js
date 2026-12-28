/*
  APIs used in this program

  CRUD
    POST   /api/products                  -> add a product
    GET    /api/products                  -> get all products
    PUT    /api/products/:id              -> update a product
    DELETE /api/products/:id              -> delete a product

  Tasks
    GET    /api/welcome/:name             -> Task 1: welcome message for the customer
    POST   /api/total                     -> Task 2: total purchase amount
    GET    /api/categories                -> Task 3, 4: categories array (changes when products are added or deleted)
    GET    /api/search-category/:name     -> Task 5: search a category and give its position
*/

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
