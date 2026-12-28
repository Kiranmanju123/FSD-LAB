/*
  APIs used in this program

  CRUD
    POST   /api/issues                    -> add an issue
    GET    /api/issues                    -> get all issues          (Task 2: title and description)
    PUT    /api/issues/:id                -> update an issue         (for example, change the status)
    DELETE /api/issues/:id                -> delete an issue

  Tasks
    GET    /api/status-count              -> Task 3: how many issues are Open, In Progress, Resolved
    GET    /api/organize                  -> Task 4: issues organized by category
    GET    /api/status/:status            -> Task 5: issues with one status (for the dynamic list)

  Task 1 (components) is in the browser (frontend/script.js).
*/

const express = require("express");
const { Issue } = require("./db/schema");

const router = express.Router();

router.post("/api/issues", async function (req, res) {
  try {
    const issue = await Issue.create(req.body);
    res.status(201).json({ message: `Issue "${issue.title}" added`, issue: issue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/issues", async function (req, res) {
  try {
    const issues = await Issue.find();
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/issues/:id", async function (req, res) {
  try {
    const issue = await Issue.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Issue updated", issue: issue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/issues/:id", async function (req, res) {
  try {
    await Issue.findByIdAndDelete(req.params.id);
    res.json({ message: "Issue deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/status-count", async function (req, res) {
  try {
    const open = await Issue.countDocuments({ status: "Open" });
    const inProgress = await Issue.countDocuments({ status: "In Progress" });
    const resolved = await Issue.countDocuments({ status: "Resolved" });

    res.json({
      total: open + inProgress + resolved,
      open: open,
      inProgress: inProgress,
      resolved: resolved
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/organize", async function (req, res) {
  try {
    const medicalEquipment = await Issue.find({ category: "Medical Equipment" });
    const softwareSystems = await Issue.find({ category: "Software Systems" });
    const networkingDevices = await Issue.find({ category: "Networking Devices" });

    res.json({
      medicalEquipment: medicalEquipment,
      softwareSystems: softwareSystems,
      networkingDevices: networkingDevices
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/status/:status", async function (req, res) {
  try {
    const issues = await Issue.find({ status: req.params.status });
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
