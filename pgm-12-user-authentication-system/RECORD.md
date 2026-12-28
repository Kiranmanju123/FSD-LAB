# Lab Record – Program 12: User Authentication System

Write these **8 parts** in the record book (about **5–6 pages**).
Text, tables and code go on the **right page**. Parts 4, 5 and 7 go on the **left page** (in pencil).

---

## 1. Question

**User Authentication System using MERN Stack**

A startup company wants to secure access to its employee portal.

**Task:** Develop a web application that allows users to register, login, and access protected pages using
authentication and authorization techniques.

---

## 2. Database Design

**Database:** `employeeportal`   **Collection:** `users`

| Field | Type | Rule |
|-------|------|------|
| `_id` | ObjectId | added by MongoDB |
| `name` | String | required |
| `email` | String | required, unique, lowercase |
| `password` | String | required (the hash of the password) |
| `salt` | String | required (random text for the hash) |
| `role` | String | default "employee", enum: employee / admin |
| `token` | String | default "" (new at every login) |
| `createdAt`, `updatedAt` | Date | added by `timestamps` |

---

## 3. API Design

| Method | URL | What it does | Who? |
|--------|-----|--------------|------|
| POST | `/api/register` | register a new user (CRUD Create) | everybody |
| POST | `/api/login` | check email and password, send a token | everybody |
| GET | `/api/portal/profile` | details of the logged in user | logged in |
| POST | `/api/portal/logout` | the token stops working | logged in |
| GET | `/api/portal/users` | get all users (CRUD Read) | admin |
| PUT | `/api/portal/users/:id` | change the role (CRUD Update) | admin |
| DELETE | `/api/portal/users/:id` | delete a user (CRUD Delete) | admin |

**Authentication** (who are you?): wrong or no token → 401.
**Authorization** (what are you allowed to do?): not an admin → 403.

---

## 4. Architecture (left page)

```
  FRONTEND                 BACKEND                       DATABASE
 +------------+  fetch   +----------------------+ Mongoose +----------------------+
 | index.html | -------> | server.js, api.js    | -------> | MongoDB              |
 | script.js  | <------- | Express (port 5012)  | <------- | employeeportal.users |
 +------------+   JSON   +----------------------+          +----------------------+
```

---

## 5. Frontend Design (left page)

```
+--------------------------------------------------------------+
|                  USER AUTHENTICATION SYSTEM                  |
+--------------------------------------------------------------+
| Register [CRUD: Create]                                      |
|     Name [      ]  Email [      ]  Password [    ] (Register)|
| Login [Authentication]                                       |
|     Email [          ]   Password [        ]   (Login)       |
| My Profile [Protected Page 1] - only for logged in users     |
|     Name | Email | Role                    (Logout)          |
| All Users [Protected Page 2] - only for an admin             |
|     # | Name | Email | Role | (Make admin) | (Delete)        |
+--------------------------------------------------------------+
```

---

## 6. Code

### 6a. `backend/db/schema.js`
```js
const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/employeeportal";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    salt: { type: String, required: true },
    role: { type: String, default: "employee", enum: ["employee", "admin"] },
    token: { type: String, default: "" }
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

module.exports = { connectDB, User };
```

### 6b. `backend/server.js`
The same as Program 1. Only this line changes: `const PORT = 5012;`

### 6c. `backend/api.js`
```js
const express = require("express");
const crypto = require("crypto");
const { User } = require("./db/schema");

const router = express.Router();

router.post("/api/register", async function (req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ message: "Name, email and password are required" });
    } else if (await User.findOne({ email: email })) {
      res.status(400).json({ message: "This email is already registered" });
    } else {
      const salt = crypto.randomBytes(16).toString("hex");
      const hash = crypto.scryptSync(password, salt, 32).toString("hex");

      let role = "employee";
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        role = "admin";
      }

      await User.create({ name: name, email: email, password: hash, salt: salt, role: role });
      res.status(201).json({ message: `"${name}" registered as ${role}. Now login.` });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/api/login", async function (req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required" });
    } else {
      const user = await User.findOne({ email: email });

      if (!user || crypto.scryptSync(password, user.salt, 32).toString("hex") !== user.password) {
        res.status(401).json({ message: "Wrong email or password" });
      } else {
        user.token = crypto.randomUUID();
        await user.save();
        res.json({ message: `Welcome ${user.name}!`, token: user.token });
      }
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.use("/api/portal", async function (req, res, next) {
  try {
    const token = req.headers.authorization;
    const user = await User.findOne({ token: token });

    if (!token || !user) {
      res.status(401).json({ message: "Please login first" });
    } else {
      req.user = user;
      next();
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/api/portal/profile", async function (req, res) {
  try {
    res.json({ name: req.user.name, email: req.user.email, role: req.user.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/api/portal/logout", async function (req, res) {
  try {
    req.user.token = "";
    await req.user.save();
    res.json({ message: "You are logged out" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.use("/api/portal/users", function (req, res, next) {
  if (req.user.role !== "admin") {
    res.status(403).json({ message: "Only an admin can open this page" });
  } else {
    next();
  }
});

router.get("/api/portal/users", async function (req, res) {
  try {
    const users = await User.find().select("name email role");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/api/portal/users/:id", async function (req, res) {
  try {
    if (req.params.id === req.user.id) {
      res.status(400).json({ message: "You cannot change your own role" });
    } else {
      await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { runValidators: true });
      res.json({ message: "Role changed" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/api/portal/users/:id", async function (req, res) {
  try {
    if (req.params.id === req.user.id) {
      res.status(400).json({ message: "You cannot delete yourself" });
    } else {
      await User.findByIdAndDelete(req.params.id);
      res.json({ message: "User deleted" });
    }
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
| Open the page without login | 401: Please login first (both protected pages) |
| Register Asha Rao (first user) | "Asha Rao" registered as admin |
| Register Ravi Kumar | "Ravi Kumar" registered as employee |
| Login Ravi with a wrong password | Wrong email or password |
| Login Ravi with the correct password | Welcome Ravi Kumar! – My Profile opens |
| Ravi opens All Users | 403: Only an admin can open this page |
| Login Asha | both protected pages open |
| Asha clicks Make admin for Ravi | Role changed |

---

## 8. Result

The User Authentication System was developed using Node.js, Express.js and MongoDB. Users can register and login,
and the protected pages were secured successfully using authentication and authorization.
