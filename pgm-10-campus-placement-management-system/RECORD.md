# Lab Record – Program 10: Campus Placement Management System

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Campus Placement Management System**

The Training and Placement Cell of an engineering college wants an online platform to manage recruitment
drives. Students can register for companies and recruiters can post opportunities.

**Tasks:** 1. Create registration forms. 2. Manage company listings. 3. Store student data.
4. Build recruiter dashboard. 5. Generate placement reports.

---

## 2. Database Design

**Database:** `placement`

**Collection 1:** `companies`

| Field | Type | Rule |
|-------|------|------|
| `companyName` | String | required |
| `jobRole` | String | required |
| `salary` | Number | required (LPA) |

**Collection 2:** `students`

| Field | Type | Rule |
|-------|------|------|
| `studentName` | String | required |
| `registrationNumber` | String | required |
| `branch` | String | required |
| `companyName` | String | required (the chosen company) |
| `status` | String | default "Applied", enum: Applied / Selected / Rejected |

Both also have `_id` (added by MongoDB) and `createdAt`, `updatedAt` (added by `timestamps`).

---

## 3. API Design

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD, 2 | POST, GET | `/api/companies` | add a company, get all companies |
| CRUD, 2 | PUT, DELETE | `/api/companies/:id` | update, delete a company |
| CRUD, 3 | POST, GET | `/api/students` | register a student, get all students |
| CRUD, 3 | PUT, DELETE | `/api/students/:id` | update (also select / reject), delete a student |
| 4 | GET | `/api/dashboard/:companyName` | students of one company |
| 5 | GET | `/api/report` | placement report |

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +---------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB             |
 | script.js  | <------- | Express (port 5010)  | <------- | placement.companies |
 +------------+   JSON   +----------------------+          | placement.students  |
                                                           +---------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|              CAMPUS PLACEMENT MANAGEMENT SYSTEM              |
+--------------------------------------------------------------+
| Add Company [CRUD][Task 1][Task 2]                           |
|     Company Name [    ]  Job Role [    ]  Salary [  ] (Save) |
| All Companies [CRUD][Task 2]                                 |
|     # | Company | Job Role | Salary | Edit | Delete          |
| Student Registration [CRUD][Task 1][Task 3]                  |
|     Name [     ]  Reg. No [    ]  Branch [v]  Company [v]    |
|     (Register Student)                                       |
| All Students [CRUD][Task 3]                                  |
|     # | Name | Reg. No | Branch | Company | Status | Ed | Del|
| Recruiter Dashboard [Task 4]   Company [Tech One v]          |
|     Name | Reg. No | Branch | Status | (Select) (Reject)     |
| Placement Report [Task 5]                                    |
|     [ 2 Companies ]  [ 3 Registrations ]  [ 1 Selected ]     |
|     Company | Salary | Applied | Selected                    |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/placement";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const companySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    jobRole: { type: String, required: true },
    salary: { type: Number, required: true }
  },
  { timestamps: true }
);

const studentSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    branch: { type: String, required: true },
    companyName: { type: String, required: true },
    status: { type: String, default: "Applied", enum: ["Applied", "Selected", "Rejected"] }
  },
  { timestamps: true }
);

const Company = mongoose.model("Company", companySchema);
const Student = mongoose.model("Student", studentSchema);

module.exports = { connectDB, Company, Student };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5010;`

### 6c. `backend/api.js`
(The 4 student APIs are the same as the 4 company APIs, so they are not written again.
Only change `Company` → `Student`, `company` → `student` and `companies` → `students`.)
```js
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

// the 4 student APIs are the same as the 4 company APIs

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
```

---

## 7. Output (left page)

| Input | Output |
|-------|--------|
| Task 2: add Tech One (Developer, 6), Data Works (Tester, 4.5) | Company "Tech One" added ... (2 companies) |
| Tasks 1, 3: register Ravi Kumar, Priya Sharma (Tech One), Arjun Rao (Data Works) | "Ravi Kumar" registered for Tech One ... (3 students) |
| Task 4: dashboard of Tech One | Ravi Kumar, Priya Sharma |
| Task 4: Select Ravi, Reject Priya | "Ravi Kumar" is Selected, "Priya Sharma" is Rejected |
| Task 5: Placement Report | Companies 2, Registrations 3, Selected 1 |
| Task 5: rows | Tech One: applied 2, selected 1 – Data Works: applied 1, selected 0 |

---

## 8. Result

The Campus Placement Management System was developed using Node.js, Express.js and MongoDB. CRUD operations were
done on companies and students, and all five tasks were executed successfully.
