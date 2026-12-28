/*
  APIs used in this program

  CRUD
    POST   /api/photos                    -> add a photo
    GET    /api/photos                    -> get all photos          (Task 1: the gallery shows them)
    PUT    /api/photos/:id                -> update a photo
    DELETE /api/photos/:id                -> delete a photo

  Tasks
    PUT    /api/like/:id                  -> Task 2: click "Like" -> likes + 1
    PUT    /api/view/:id                  -> Task 5: a photo is opened -> views + 1, send its new information

  Task 3 (hover effects) and Task 4 (keyboard actions) happen only in the browser (frontend/script.js).
*/

const express = require("express");
const { Photo } = require("./db/schema");

const router = express.Router();

router.post("/api/photos", async function (req, res) {
  try {
    const photo = await Photo.create(req.body);
    res.status(201).json({ message: `Photo "${photo.title}" added`, photo: photo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/photos", async function (req, res) {
  try {
    const photos = await Photo.find();
    res.json(photos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/photos/:id", async function (req, res) {
  try {
    const photo = await Photo.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Photo updated", photo: photo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/photos/:id", async function (req, res) {
  try {
    await Photo.findByIdAndDelete(req.params.id);
    res.json({ message: "Photo deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/like/:id", async function (req, res) {
  try {
    const photo = await Photo.findById(req.params.id);
    photo.likes = photo.likes + 1;
    await photo.save();
    res.json({ message: `You liked "${photo.title}"`, photo: photo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/view/:id", async function (req, res) {
  try {
    const photo = await Photo.findById(req.params.id);
    photo.views = photo.views + 1;
    await photo.save();
    res.json({ photo: photo });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
