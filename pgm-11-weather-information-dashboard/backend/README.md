# backend folder – the server part

| File | What is inside |
|------|----------------|
| `server.js` | only the server: Express setup + start the server |
| `api.js` | **all the APIs**: 4 CRUD + 1 for the weather (the list of APIs is written at the top as a comment) |
| `db/schema.js` | MongoDB connection + City schema/model (see [db/README.md](db/README.md)) |
| `package.json` | the backend packages (express, mongoose, cors) and the `npm start` command |
| `node_modules/` | the installed packages, created by `npm install` |

```
server.js  ──uses──>  api.js         (the APIs)
           ──uses──>  db/schema.js   (connectDB)
api.js     ──uses──>  db/schema.js   (City)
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
| 1 | Create | `POST` | `/api/cities` | `{ name, note }` | `{ message, city }` |
| 2 | Read | `GET` | `/api/cities` | – | array of cities |
| 3 | Update | `PUT` | `/api/cities/:id` | the fields to change | `{ message, city }` |
| 4 | Delete | `DELETE` | `/api/cities/:id` | – | `{ message }` |
| 5 | Task | `GET` | `/api/weather/:city` | – | `{ city, country, temperature, humidity, windSpeed, condition }` |

Open a `GET` API in the browser to see its JSON: http://localhost:5011/api/weather/Mysuru

---

## 2. server.js – only the server

`server.js` is **the same in all the programs**. Only the port changes (Program 11 → `5011`).

```js
app.use(cors());              // allow a page from another address (e.g. Live Server) to call us
app.use(express.json());      // read the JSON the browser sends → req.body
app.use(express.static(...)); // show frontend/index.html at http://localhost:5011
app.use(apiRoutes);           // add all the APIs from api.js to the app
```
```js
await connectDB();            // 1. connect to MongoDB
app.listen(PORT, ...);        // 2. start waiting for requests on port 5011
```

---

## 3. api.js – all the APIs

```
api.js
 ├── 1. comment at the top   list of APIs (CRUD first, then tasks)
 ├── 2. imports              express, City
 ├── 3. router               const router = express.Router();
 ├── 4. the 4 CRUD APIs      router.post / router.get / router.put / router.delete
 ├── 5. the task APIs        the weather API
 └── 6. export               module.exports = router;
```

### Every API has the same pattern
```js
router.get("/api/something", async function (req, res) {
  try {
    // 1. work with MongoDB (City.find / create / ...)
    res.json({ ... });                                    // 2. send the answer
  } catch (error) {
    res.status(500).json({ message: error.message });    // something broke
  }
});
```

**No extra checks:** the rules are in `db/schema.js` (`required`, `default`). An empty box →
*Path ... is required.* → **500** with that message.

**Why are the task URLs not under `/api/cities/...`?** `PUT` and `DELETE /api/cities/:id` match **any**
word after `/api/cities/`. Giving the tasks their own URLs keeps them apart.

---

## 4. The CRUD APIs

| API | Code |
|-----|------|
| Create | `City.create(req.body)` |
| Read | `City.find()` |
| Update | `City.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })` |
| Delete | `City.findByIdAndDelete(req.params.id)` |

---

## 5. The task API – current weather: `GET /api/weather/Mysuru`

The backend asks the free public API **wttr.in** for the weather, and sends the answer to our page.

### Step 1 – Call the public API
```js
const response = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
```
We already know `fetch` from the frontend. In Node.js (version 18 or newer) the **backend** can use it too.

- `encodeURIComponent(city)` makes the text safe for a URL (for example the space in `New Delhi`).
- `format=j1` means: send the answer as **JSON**. Without it, wttr.in sends a web page.

### Step 2 – Was the city found?
```js
if (!response.ok) {
  res.status(404).json({ message: `City "${city}" not found, or the weather service is busy` });
}
```
`response.ok` is `false` when wttr.in does not know the city. It is the same check as in `script.js`.

### Step 3 – Take only what we need
```js
const data = await response.json();
const current = data.current_condition[0];
```
wttr.in sends a very big JSON. The weather of **now** is in `current_condition`. It is an array with one item, so we
write `[0]`:

| In the JSON of wttr.in | Meaning | Our name |
|------------------------|---------|----------|
| `current.temp_C` | temperature (°C) | `temperature` |
| `current.humidity` | humidity (%) | `humidity` |
| `current.windspeedKmph` | wind speed (km/h) | `windSpeed` |
| `current.weatherDesc[0].value` | the weather in words | `condition` |
| `data.nearest_area[0].country[0].value` | the country | `country` |

Then we send only these to the page:
```json
{ "city": "Mysuru", "country": "India", "temperature": "24", "humidity": "70", "windSpeed": "8", "condition": "Cloudy" }
```

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, weather sent, city updated or deleted |
| 201 | Created | city saved |
| 404 | Not found | wttr.in does not know this city |
| 500 | Server error | no internet, empty box (`required`), MongoDB stopped, wrong id |
