/*
  APIs used in this program

  CRUD  (Task 1: book management module)
    POST   /api/books                     -> add a book             (Task 2)
    GET    /api/books                     -> get all books
    PUT    /api/books/:id                 -> update a book          (Task 3)
    DELETE /api/books/:id                 -> delete a book          (Task 4)

  Tasks
    GET    /api/search/:text              -> Task 2: search books by title, author or category
    GET    /api/inventory                 -> Task 5: how many books are Available and Issued
*/

const express = require("express");
const { Book } = require("./db/schema");

const router = express.Router();

router.post("/api/books", async function (req, res) {
  try {
    const book = await Book.create(req.body);
    res.status(201).json({ message: `Book "${book.title}" added`, book: book });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/books", async function (req, res) {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/books/:id", async function (req, res) {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Book updated", book: book });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/books/:id", async function (req, res) {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "Book deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/search/:text", async function (req, res) {
  try {
    const text = req.params.text.toLowerCase();
    const books = await Book.find();

    const result = [];
    for (const book of books) {
      const details = `${book.title} ${book.author} ${book.category}`.toLowerCase();
      if (details.includes(text)) {
        result.push(book);
      }
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/inventory", async function (req, res) {
  try {
    const available = await Book.countDocuments({ status: "Available" });
    const issued = await Book.countDocuments({ status: "Issued" });

    res.json({
      total: available + issued,
      available: available,
      issued: issued
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
