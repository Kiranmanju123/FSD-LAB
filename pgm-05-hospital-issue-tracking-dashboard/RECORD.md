# Lab Record – Program 5: Hospital Issue Tracking Dashboard

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**Hospital Issue Tracking Dashboard**

A multi-specialty hospital receives numerous maintenance requests related to medical equipment, software
systems, and networking devices. The IT department requires a dashboard to track issues.

**Tasks:** 1. Create React components. 2. Display issue title and description. 3. Show issue status.
4. Organize issue data. 5. Render dynamic lists.

---

## 2. Database Design

**Database:** `hospital`   **Collection:** `issues`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `title` | String | required |
| `description` | String | required |
| `category` | String | required, enum: Medical Equipment / Software Systems / Networking Devices |
| `priority` | String | required, enum: Low / Medium / High |
| `status` | String | default "Open", enum: Open / In Progress / Resolved |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design

| Task | Method | URL | What it does |
|------|--------|-----|--------------|
| CRUD | POST | `/api/issues` | add an issue |
| CRUD, 2 | GET | `/api/issues` | get all issues (title and description) |
| CRUD | PUT | `/api/issues/:id` | update an issue (e.g. its status) |
| CRUD | DELETE | `/api/issues/:id` | delete an issue |
| 3 | GET | `/api/status-count` | number of Open, In Progress, Resolved issues |
| 4 | GET | `/api/organize` | issues in 3 groups by category |
| 5 | GET | `/api/status/:status` | issues with one status (for the dynamic list) |

**Task 1 – components** (in `frontend/script.js`): `StatusBadge(status)`, `IssueRow(issue, number)`,
`IssueItem(issue)`. Each is a function that returns one piece of the page, like a React component.

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +-------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB           |
 | script.js  | <------- | Express (port 5005)  | <------- | hospital.issues   |
 +------------+   JSON   +----------------------+          +-------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|              HOSPITAL ISSUE TRACKING DASHBOARD               |
+--------------------------------------------------------------+
| Report an Issue [CRUD]  Title [  ] Description [  ]          |
|            Category [v] Priority [v] Status [v] (Save Issue) |
| All Issues [CRUD][Task 1][Task 2]                            |
|   # | Title + description | Category | Priority | (Open) |E x|
| Issue Status [Task 3]  [4 Total][2 Open][1 In Prog.][1 Res.] |
| Issues by Category [Task 4]  Medical | Software | Networking |
| Issues by Status [Task 5]    Show status [Open v]            |
|   - ECG machine not printing - High priority (Open)          |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/hospital";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true, enum: ["Medical Equipment", "Software Systems", "Networking Devices"] },
    priority: { type: String, required: true, enum: ["Low", "Medium", "High"] },
    status: { type: String, default: "Open", enum: ["Open", "In Progress", "Resolved"] }
  },
  { timestamps: true }
);

const Issue = mongoose.model("Issue", issueSchema);

module.exports = { connectDB, Issue };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5005;`

### 6c. `backend/api.js`
```js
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
```

### 6d. Components (Task 1) and dynamic list (Task 5) – from `frontend/script.js`
```js
function StatusBadge(status) {
  let colour = "green";
  if (status === "Open") {
    colour = "red";
  } else if (status === "In Progress") {
    colour = "blue";
  }
  return `<span class="status ${colour}">${status}</span>`;
}

function IssueRow(issue, number) {
  return `
    <tr>
      <td>${number}</td>
      <td>
        <b>${issue.title}</b>
        <div class="description">${issue.description}</div>
      </td>
      <td>${issue.category}</td>
      <td>${issue.priority}</td>
      <td>${StatusBadge(issue.status)}</td>
      <td>
        <button class="edit" onclick="editIssue('${issue._id}')">Edit</button>
        <button class="delete" onclick="deleteIssue('${issue._id}')">Delete</button>
      </td>
    </tr>`;
}

function IssueItem(issue) {
  return `<li>${issue.title} – ${issue.priority} priority ${StatusBadge(issue.status)}</li>`;
}

function renderList(listId, issueArray) {
  let items = "";
  issueArray.forEach(function (issue) {
    items += IssueItem(issue);
  });

  if (issueArray.length === 0) {
    items = `<li class="hint">No issues</li>`;
  }

  document.getElementById(listId).innerHTML = items;
}
```

---

## 7. Output (left page)

| Input | Output |
|-------|--------|
| Add 4 issues (ECG, Billing, Wi-Fi, X-ray) | Issue "ECG machine not printing" added ... (status Open) |
| Update Billing → In Progress, Wi-Fi → Resolved | Issue updated |
| Task 2: All Issues table | each title with its description |
| Task 3: Issue Status | Total 4, Open 2, In Progress 1, Resolved 1 |
| Task 4: Issues by Category | Medical: ECG, X-ray · Software: Billing · Networking: Wi-Fi |
| Task 5: Show status = Open | ECG machine not printing, X-ray printer jam |

---

## 8. Result

The Hospital Issue Tracking Dashboard was developed using Node.js, Express.js and MongoDB. CRUD operations
were done on issues, and all five tasks were executed successfully using components and dynamic lists.
