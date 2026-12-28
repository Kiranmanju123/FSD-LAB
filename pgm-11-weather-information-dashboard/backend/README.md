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

The weather API does not know city **names**. It only knows **latitude and longitude** (the place on the map).
So we need 3 steps:

### Step 1 – Find the city
```js
const placeResponse = await fetch(placeUrl, { headers: { "User-Agent": "fsd-lab-weather-program" } });
const places = await placeResponse.json();
```
We already know `fetch` from the frontend. In Node.js (version 18 or newer) the **backend** can use it too.

The reply is an **array** of places. We asked for only one (`limit=1`):
```json
[ { "name": "Mysuru", "lat": "12.3051828", "lon": "76.6553609", "address": { "country": "India" } } ]
```
- Empty array → the city does not exist → **404** *City "..." not found*.
- `User-Agent` tells the service who is asking. Nominatim wants every program to send its name.

### Step 2 – Get the weather of that place
```js
const weatherResponse = await fetch(weatherUrl);
const weatherData = await weatherResponse.json();
const current = weatherData.current;
```
`weatherUrl` has the latitude and longitude from step 1, and the 4 values we want:

| In the URL | Meaning |
|------------|---------|
| `temperature_2m` | temperature (°C) |
| `relative_humidity_2m` | humidity (%) |
| `wind_speed_10m` | wind speed (km/h) |
| `weather_code` | a number for the weather, see step 3 |

### Step 3 – Change the weather number into words
The weather API sends a number, for example `61`. A simple `if / else if` changes it into words:

| `weather_code` | Condition |
|----------------|-----------|
| 0 | Clear sky |
| 1 – 3 | Cloudy |
| 45, 48 | Fog |
| 51 – 67 | Rain |
| 71 – 77 | Snow |
| 80 – 82 | Rain showers |
| 85, 86 | Snow showers |
| 95 – 99 | Thunderstorm |

Then we send only what the page needs:
```json
{ "city": "Mysuru", "country": "India", "temperature": 24.5, "humidity": 70, "windSpeed": 8.2, "condition": "Cloudy" }
```

---

## 6. Status codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | list sent, weather sent, city updated or deleted |
| 201 | Created | city saved |
| 404 | Not found | this city does not exist |
| 500 | Server error | no internet, empty box (`required`), MongoDB stopped, wrong id |
