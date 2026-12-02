# Lab Record – Program 3: Employee Performance Evaluation System

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Employee Performance Evaluation System**

The Human Resources department of a software company wants to automate employee performance evaluation.
The application should maintain employee details and determine promotion eligibility.

**Tasks:** 1. Create employee objects. 2. Store employee details. 3. Add promotion eligibility dynamically.
4. Display employee reports. 5. Iterate through object properties.

---

## 2. Database Design

**Database:** `company`   **Collection:** `employees`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `employeeId` | String | required |
| `name` | String | required |
| `department` | String | required |
| `experience` | Number | required |
| `rating` | Number | required (1 to 5) |
| `promotionEligible` | Boolean | added later by Task 3 |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

**Promotion rule:** rating more than 3.8 → eligible.

---

## 3. API Design

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD, 1, 2 | POST | `/api/employees` | create the employee object and store it |
| CRUD | GET | `/api/employees` | get all employees |
| CRUD | PUT | `/api/employees/:id` | update an employee |
| CRUD | DELETE | `/api/employees/:id` | delete an employee |
| 3 | PUT | `/api/promotion` | add `promotionEligible` (true / false) to every employee |
| 4 | GET | `/api/report` | total, eligible, not eligible, not evaluated, average rating |
| 5 | GET | `/api/properties/:id` | every property of one employee (`for...in`) |

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +--------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB            |
 | script.js  | <------- | Express (port 5003)  | <------- | company.employees  |
 +------------+   JSON   +----------------------+          +--------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|           EMPLOYEE PERFORMANCE EVALUATION SYSTEM             |
+--------------------------------------------------------------+
| Add Employee [CRUD][Task 1][Task 2]  ID [ ] Name [ ] Dept [v]|
|        Experience [ ] Rating [ ] (Save)  { "name": ... }     |
| All Employees [CRUD]  ID | Name | Rating | Promotion | E D x |
| Promotion Eligibility [Task 3]      (Evaluate Promotion)     |
| Employee Report [Task 4]  [4 Total][3 Elig.][1 Not][0][4.3]  |
| Object Properties [Task 5]   Property | Value                |
+--------------------------------------------------------------+
   E = Edit   D = Details   x = Delete
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/company";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const employeeSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    experience: { type: Number, required: true },
    rating: { type: Number, required: true },
    promotionEligible: Boolean
  },
  { timestamps: true }
);

const Employee = mongoose.model("Employee", employeeSchema);

module.exports = { connectDB, Employee };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5003;`

### 6c. `backend/api.js`
```js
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
```

---

## 7. Output (left page)

| Input | Output |
|-------|--------|
| Tasks 1, 2: EMP101, Ravi Kumar, Development, 5, 4.5 | Employee "Ravi Kumar" added (object shown) |
| Add Priya (4.8), Arjun (3.8), Sneha (4) | 4 employees |
| Task 5: Details of Ravi (before Task 3) | Employee "Ravi Kumar" has 9 properties |
| Task 3: Evaluate Promotion | Promotion eligibility added to 4 employee(s) – Arjun not eligible |
| Task 5: Details of Ravi (after Task 3) | 10 properties (promotionEligible : true) |
| Task 4: Report | Total 4, Eligible 3, Not eligible 1, Not evaluated 0, Average 4.3 |

---

## 8. Result

The Employee Performance Evaluation System was developed using Node.js, Express.js and MongoDB. CRUD
operations were done on employees, and all five tasks were executed successfully using JavaScript objects,
dynamic properties and the for...in loop.
