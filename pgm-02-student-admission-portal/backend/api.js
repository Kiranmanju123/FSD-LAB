/*
  APIs used in this program

  CRUD
    POST   /api/admissions                -> add an admission       (Task 1: read admission details)
    GET    /api/admissions                -> get all admissions
    PUT    /api/admissions/:id            -> update an admission
    DELETE /api/admissions/:id            -> delete an admission

  Tasks
    GET    /api/name-length               -> Task 2: length of each student name
    GET    /api/department-code           -> Task 3: department code (first letter of each word)
    PUT    /api/replace-department        -> Task 4: replace old text with new text in department names
    GET    /api/palindrome                -> Task 5: registration number valid if it is a palindrome
*/

const express = require("express");
const { Admission } = require("./db/schema");

const router = express.Router();

router.post("/api/admissions", async function (req, res) {
  try {
    const admission = await Admission.create(req.body);
    res.status(201).json({ message: `Admission of "${admission.studentName}" added`, admission: admission });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/admissions", async function (req, res) {
  try {
    const admissions = await Admission.find();
    res.json(admissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/admissions/:id", async function (req, res) {
  try {
    const admission = await Admission.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Admission updated", admission: admission });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/admissions/:id", async function (req, res) {
  try {
    await Admission.findByIdAndDelete(req.params.id);
    res.json({ message: "Admission deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/name-length", async function (req, res) {
  try {
    const admissions = await Admission.find();

    const result = [];
    for (const admission of admissions) {
      result.push({ studentName: admission.studentName, length: admission.studentName.length });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/department-code", async function (req, res) {
  try {
    const admissions = await Admission.find();

    const result = [];
    for (const admission of admissions) {
      const words = admission.department.split(" ");
      let code = "";
      for (const word of words) {
        if (word !== "" && word !== "and" && word !== "of") {
          code = code + word[0].toUpperCase();
        }
      }
      result.push({ department: admission.department, code: code });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/replace-department", async function (req, res) {
  try {
    const oldName = req.body.oldName;
    const newName = req.body.newName;

    if (oldName === "" || newName === "") {
      res.status(400).json({ message: "Type both the old name and the new name" });
    } else {
      const admissions = await Admission.find();
      let count = 0;
      for (const admission of admissions) {
        if (admission.department.includes(oldName)) {
          admission.department = admission.department.replace(oldName, newName);
          await admission.save();
          count = count + 1;
        }
      }
      res.json({ message: `"${oldName}" replaced with "${newName}" in ${count} record(s)` });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/palindrome", async function (req, res) {
  try {
    const admissions = await Admission.find();

    const result = [];
    for (const admission of admissions) {
      const regNo = admission.registrationNumber;
      const reversed = regNo.split("").reverse().join("");
      let status = "";
      if (regNo === reversed) {
        status = "Valid";
      } else {
        status = "Invalid";
      }
      result.push({ registrationNumber: regNo, reversed: reversed, status: status });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
