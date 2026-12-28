/*
  APIs used in this program

  Open for everybody
    POST   /api/register                  -> CRUD Create: register a new user
    POST   /api/login                     -> check email and password, send back a token

  Protected: only with a correct token  (AUTHENTICATION - who are you?)
    router.use("/api/portal", ...)        -> checks the token before every API below
    GET    /api/portal/profile            -> details of the logged in user
    POST   /api/portal/logout             -> the token stops working

  Protected: only for an admin  (AUTHORIZATION - what are you allowed to do?)
    router.use("/api/portal/users", ...)  -> checks the role before every API below
    GET    /api/portal/users              -> CRUD Read: get all users
    PUT    /api/portal/users/:id          -> CRUD Update: change the role of a user
    DELETE /api/portal/users/:id          -> CRUD Delete: delete a user
*/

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
