# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: register, login, profile, logout + 3 for the admin (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + User schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (User)
```

**Run everything from inside this `backend` folder:**
```bash
cd backend
npm install --registry=https://registry.npmjs.org/
npm start
```

---

## 1. All APIs (at a glance)

| No | What | Method | URL | Send | Get back |
|----|------|--------|-----|------|----------|
| 1 | Create (register) | `POST` | `/api/register` | `{ name, email, password }` | `{ message }` |
| 2 | Login | `POST` | `/api/login` | `{ email, password }` | `{ message, token }` |
| 3 | Profile | `GET` | `/api/portal/profile` | token | `{ name, email, role }` |
| 4 | Logout | `POST` | `/api/portal/logout` | token | `{ message }` |
| 5 | Read users | `GET` | `/api/portal/users` | token of an admin | array of users |
| 6 | Update role | `PUT` | `/api/portal/users/:id` | token of an admin, `{ role }` | `{ message }` |
| 7 | Delete user | `DELETE` | `/api/portal/users/:id` | token of an admin | `{ message }` |

The token is sent in the **header** `Authorization`, not in the body.
In **Postman**: copy the token from the login reply → open **Headers** → add the key `Authorization` and paste the token.

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 12 → `5012`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5012
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5012
```

---

## 3. api.js – the order is important

Express reads the file from **top to bottom**. In this program the two checks stand **between** the APIs:

```
api.js
 ├── POST /api/register, POST /api/login        open for everybody
 │
 ├── router.use("/api/portal", ...)             CHECK 1: is the token correct?      no → 401, stop
 ├── GET  /api/portal/profile
 ├── POST /api/portal/logout
 │
 ├── router.use("/api/portal/users", ...)       CHECK 2: is this user an admin?     no → 403, stop
 ├── GET    /api/portal/users
 ├── PUT    /api/portal/users/:id
 └── DELETE /api/portal/users/:id
```

Such a check is called **middleware** (we know it from the log in Program 7). `next()` means: *everything is
fine, go on to the API*. Without `next()` the request stops there.

---

## 4. Register: `POST /api/register` (CRUD Create)

**1. Check the data** – an empty box or an email that is already used → **400**.

**2. Never save the real password. Save a hash:**
```js
const salt = crypto.randomBytes(16).toString("hex");
const hash = crypto.scryptSync(password, salt, 32).toString("hex");
```

| Word | Meaning |
|------|---------|
| `crypto` | a part of Node.js, no installation needed |
| **salt** | a random text, different for every user. So two users with the same password get different hashes |
| **hash** | the password changed into a long text like `9f2c81...`. It **cannot** be changed back into the password |

**3. Choose the role:**
```js
let role = "employee";
const userCount = await User.countDocuments();
if (userCount === 0) {
  role = "admin";
}
```
The first user becomes the admin. The role is **never** read from `req.body`. If it were, anybody could send
`"role": "admin"` and become an admin.

---

## 5. Login: `POST /api/login`

```js
if (!user || crypto.scryptSync(password, user.salt, 32).toString("hex") !== user.password) {
  res.status(401).json({ message: "Wrong email or password" });
} else {
  user.token = crypto.randomUUID();
  await user.save();
  res.json({ message: `Welcome ${user.name}!`, token: user.token });
}
```
- We cannot read the saved password. So we make a hash of the typed password again, **with the same salt**, and
  compare the two hashes. Same hash = same password.
- `crypto.randomUUID()` makes a long random text, for example `c1f0a9e2-7b1d-4c55-9a3e-0d7f2b6c8e41`. This is the
  **token**: like a visitor card. Nobody can guess it.
- Wrong email and wrong password get the **same** message, so a stranger cannot find out who is registered.

---

## 6. Check 1 – Authentication: is this user logged in?

```js
const token = req.headers.authorization;
const user = await User.findOne({ token: token });

if (!token || !user) {
  res.status(401).json({ message: "Please login first" });
} else {
  req.user = user;
  next();
}
```
It finds the user who has this token. `req.user = user` keeps the user, so the APIs below can use it:
`req.user.name`, `req.user.role`.

**Why `!token`?** Logged out users have an empty token `""` in the database. Without this check, a request with an
empty token would find one of them.

## 7. Check 2 – Authorization: is this user an admin?

```js
if (req.user.role !== "admin") {
  res.status(403).json({ message: "Only an admin can open this page" });
} else {
  next();
}
```

---

## 8. The user APIs (CRUD Read, Update, Delete)

| API | Code |
|-----|------|
| Read | `User.find().select("name email role")` – only these fields. The hash, salt and token are never sent |
| Update | `User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { runValidators: true })` – only the role |
| Delete | `User.findByIdAndDelete(req.params.id)` |

An admin cannot change or delete **himself or herself** (**400**). Otherwise there might be no admin left.

---

## 9. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | login correct, profile sent, role changed |
| 201 | Created | user registered |
| 400 | Wrong data was sent | empty box, email already registered |
| 401 | Not logged in | no token, wrong token, wrong password |
| 403 | Not allowed | an employee opens **All Users** |
| 500 | Server error | wrong role (`enum`), MongoDB stopped, wrong id |
