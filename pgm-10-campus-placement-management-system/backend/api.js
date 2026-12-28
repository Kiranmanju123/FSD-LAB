/*
  APIs used in this program

  CRUD for companies  (Task 2: manage company listings)
    POST   /api/companies                 -> add a company
    GET    /api/companies                 -> get all companies
    PUT    /api/companies/:id             -> update a company
    DELETE /api/companies/:id             -> delete a company

  CRUD for students  (Task 3: store student data)
    POST   /api/students                  -> register a student for a company
    GET    /api/students                  -> get all students
    PUT    /api/students/:id              -> update a student       (also used to select or reject)
    DELETE /api/students/:id              -> delete a student

  Tasks
    GET    /api/dashboard/:companyName    -> Task 4: recruiter dashboard, the students of one company
    GET    /api/report                    -> Task 5: placement report

  Task 1 (registration forms) is in the browser (frontend/index.html).
*/

const express = require("express");
const { Company, Student } = require("./db/schema");

const router = express.Router();

router.post("/api/companies", async function (req, res) {
  try {
    const company = await Company.create(req.body);
    res.status(201).json({ message: `Company "${company.companyName}" added`, company: company });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/companies", async function (req, res) {
  try {
    const companies = await Company.find();
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/companies/:id", async function (req, res) {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Company updated", company: company });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/companies/:id", async function (req, res) {
  try {
    await Company.findByIdAndDelete(req.params.id);
    res.json({ message: "Company deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/api/students", async function (req, res) {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ message: `"${student.studentName}" registered for ${student.companyName}`, student: student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/students", async function (req, res) {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/students/:id", async function (req, res) {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Student updated", student: student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/students/:id", async function (req, res) {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/dashboard/:companyName", async function (req, res) {
  try {
    const students = await Student.find({ companyName: req.params.companyName });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/report", async function (req, res) {
  try {
    const companies = await Company.find();
    const registrations = await Student.countDocuments();
    const selected = await Student.countDocuments({ status: "Selected" });

    const rows = [];
    for (const company of companies) {
      const name = company.companyName;
      const applied = await Student.countDocuments({ companyName: name });
      const placed = await Student.countDocuments({ companyName: name, status: "Selected" });
      rows.push({ companyName: name, salary: company.salary, applied: applied, selected: placed });
    }

    res.json({
      companies: companies.length,
      registrations: registrations,
      selected: selected,
      rows: rows
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
