/*
  APIs used in this program

  CRUD
    POST   /api/employees                 -> add an employee          (Task 1: create the object, Task 2: store it)
    GET    /api/employees                 -> get all employees
    PUT    /api/employees/:id             -> update an employee
    DELETE /api/employees/:id             -> delete an employee

  Tasks
    PUT    /api/promotion                 -> Task 3: add promotion eligibility to every employee
    GET    /api/report                    -> Task 4: employee report
    GET    /api/properties/:id            -> Task 5: every property of one employee (for...in)
*/

const express = require("express");
const { Employee } = require("./db/schema");

const router = express.Router();

router.post("/api/employees", async function (req, res) {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json({ message: `Employee "${employee.name}" added`, employee: employee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/employees", async function (req, res) {
  try {
    const employees = await Employee.find();
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/employees/:id", async function (req, res) {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ message: "Employee updated", employee: employee });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/employees/:id", async function (req, res) {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.json({ message: "Employee deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/promotion", async function (req, res) {
  try {
    const employees = await Employee.find();

    for (const employee of employees) {
      if (employee.rating > 3.8) {
        employee.promotionEligible = true;
      } else {
        employee.promotionEligible = false;
      }
      await employee.save();
    }

    res.json({ message: `Promotion eligibility added to ${employees.length} employee(s)` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/report", async function (req, res) {
  try {
    const employees = await Employee.find();

    let eligible = 0;
    let notEligible = 0;
    let totalRating = 0;
    for (const employee of employees) {
      totalRating = totalRating + employee.rating;
      if (employee.promotionEligible === true) {
        eligible = eligible + 1;
      } else if (employee.promotionEligible === false) {
        notEligible = notEligible + 1;
      }
    }

    let averageRating = 0;
    if (employees.length > 0) {
      averageRating = (totalRating / employees.length).toFixed(1);
    }

    res.json({
      total: employees.length,
      eligible: eligible,
      notEligible: notEligible,
      notEvaluated: employees.length - eligible - notEligible,
      averageRating: averageRating
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/properties/:id", async function (req, res) {
  try {
    const employee = await Employee.findById(req.params.id);
    const employeeObject = employee.toObject();

    const properties = [];
    for (const key in employeeObject) {
      properties.push({ key: key, value: employeeObject[key] });
    }

    res.json({ message: `Employee "${employee.name}" has ${properties.length} properties`, properties: properties });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
