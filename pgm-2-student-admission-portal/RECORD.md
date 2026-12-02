# Lab Record – Program 2: Student Admission Portal

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Student Admission Portal**

A university is developing an online admission portal to automate student registration. The system should
validate applicant information, process registration numbers, and extract department details from
admission records.

**Tasks:** 1. Read admission details from the user. 2. Calculate string length. 3. Extract department code.
4. Replace department names. 5. Validate registration numbers using palindrome checking.

---

## 2. Database Design

**Database:** `admission`   **Collection:** `admissions`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `studentName` | String | required |
| `registrationNumber` | String | required |
| `department` | String | required |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD, 1 | POST | `/api/admissions` | add an admission (details read from the form) |
| CRUD | GET | `/api/admissions` | get all admissions |
| CRUD | PUT | `/api/admissions/:id` | update an admission |
| CRUD | DELETE | `/api/admissions/:id` | delete an admission |
| 2 | GET | `/api/name-length` | length of each student name |
| 3 | GET | `/api/department-code` | first letter of each word of the department |
| 4 | PUT | `/api/replace-department` | replace old text with new text in all departments |
| 5 | GET | `/api/palindrome` | registration number Valid if it is a palindrome |

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +----------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB              |
 | script.js  | <------- | Express (port 5002)  | <------- | admission.admissions |
 +------------+   JSON   +----------------------+          +----------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|           UNIVERSITY - STUDENT ADMISSION PORTAL              |
+--------------------------------------------------------------+
| New Admission [CRUD][Task 1]  Name [    ] Reg. No [    ]     |
|                               Department [        ] (Save)   |
| All Admissions [CRUD]  # | Name | Reg. No | Dept | Edit | Del |
| Name Length [Task 2]          Ravi Kumar | 10                |
| Department Code [Task 3]      Computer Science and Eng. | CSE |
| Replace Department [Task 4]   Old [Engg] New [Engineering]   |
| Palindrome Check [Task 5]     12321 | 12321 | Valid          |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/admission";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const admissionSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    department: { type: String, required: true }
  },
  { timestamps: true }
);

const Admission = mongoose.model("Admission", admissionSchema);

module.exports = { connectDB, Admission };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5002;`

### 6c. `backend/api.js`
```js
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
```

---

## 7. Output (left page)

| Input | Output |
|-------|--------|
| Task 1: Ravi Kumar, 12321, Computer Science and Engineering | Admission of "Ravi Kumar" added |
| Task 2: Ravi Kumar / Meena Gowda / Arjun Rao | 10 / 11 / 9 |
| Task 3: Computer Science and Engineering / Mechanical Engg | CSE / ME |
| Task 4: old = Engg, new = Engineering | "Engg" replaced with "Engineering" in 2 record(s) |
| Task 5: 12321 / 12345 | Valid / Invalid (reversed 54321) |

---

## 8. Result

The Student Admission Portal was developed using Node.js, Express.js and MongoDB. CRUD operations were
done on admissions, and all five tasks were executed successfully using JavaScript string functions.
