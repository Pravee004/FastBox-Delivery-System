# 🚚 FastBox Mystery Delivery System

A full-stack logistics simulation web application built with **React.js**, **Python Flask**, and **MySQL**.

FastBox simulates a delivery company's daily operations — assigning packages to the nearest delivery agents, computing travel distances using Euclidean geometry, and generating detailed performance reports.

---

## ✨ Features

- **JSON Upload** — Drag-and-drop upload supporting both base case and test case formats
- **Smart Assignment** — Packages automatically assigned to the nearest agent using Euclidean distance
- **Delivery Simulation** — Computes pickup distance (agent → warehouse) + delivery distance (warehouse → destination)
- **Performance Report** — Per-agent statistics including packages delivered, total distance, and efficiency score
- **Best Agent Detection** — Automatically identifies the most efficient agent (lowest distance per package)
- **ASCII Route Map** — Visual grid showing warehouse/agent/destination positions
- **Canvas Map** — 2D coordinate visualization with route lines
- **CSV Export** — Download full delivery log as CSV
- **JSON Export** — Download `report.json` in assignment format
- **Random Delays** — Optional delivery delay simulation (0–10 seconds)
- **Dual JSON Format Support** — Handles both array-of-objects and object-keyed formats

---

## 📁 Project Structure

```
fastbox/
├── backend/
│   ├── app.py                    # Flask application factory
│   ├── requirements.txt          # Python dependencies
│   ├── .env.example              # Environment variables template
│   ├── routes/
│   │   └── routes.py             # API route registration
│   ├── controllers/
│   │   ├── upload_controller.py  # File upload handling
│   │   └── simulation_controller.py  # Simulation + report endpoints
│   ├── services/
│   │   └── simulation_service.py # Core simulation logic
│   ├── models/
│   │   └── models.py             # SQLAlchemy ORM models
│   ├── utils/
│   │   ├── json_parser.py        # JSON normalization (both formats)
│   │   ├── distance.py           # Euclidean distance helpers
│   │   └── ascii_map.py          # ASCII grid generator
│   ├── database/
│   │   ├── db.py                 # SQLAlchemy instance
│   │   └── schema.sql            # MySQL table definitions
│   ├── uploads/                  # Uploaded JSON files (auto-created)
│   └── reports/                  # Generated reports (auto-created)
│
└── frontend/
    ├── package.json
    └── src/
        ├── App.jsx               # Router + global context
        ├── index.js              # React entry point
        ├── pages/
        │   ├── Dashboard.jsx     # Overview metrics + agent performance
        │   ├── Upload.jsx        # File upload + simulation trigger
        │   ├── Agents.jsx        # Agent table with stats
        │   ├── Packages.jsx      # Package table with assignments
        │   ├── Report.jsx        # Full report + export buttons
        │   └── RouteMap.jsx      # ASCII + canvas visualization
        ├── services/
        │   └── api.js            # Axios API client
        ├── utils/
        │   └── simulation.js     # Client-side simulation logic
        └── styles/
            └── global.css        # Full design system
```

---

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- MySQL 8+ (optional — app works without it)

---

### 1. Backend Setup

```bash
cd fastbox/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials

# Run the Flask server
python app.py
```

Backend runs at: `http://localhost:5000`

---

### 2. Database Setup (MySQL — optional)

```sql
-- Run in MySQL:
SOURCE backend/database/schema.sql;
```

Or let Flask auto-create tables on first run (`db.create_all()` in `app.py`).

If MySQL is unavailable, the app still works — simulation runs in-memory and reports save to `backend/reports/`.

---

### 3. Frontend Setup

```bash
cd fastbox/frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs at: `http://localhost:3000`

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/api/upload` | Upload JSON file |
| `POST` | `/api/simulate` | Run simulation with parsed data |
| `GET` | `/api/report/download?session_id=...` | Download report.json |
| `POST` | `/api/report/csv` | Download delivery log as CSV |

### Example: Upload + Simulate

```bash
# Upload JSON
curl -X POST http://localhost:5000/api/upload \
  -F "file=@base_case.json"

# Run simulation (use session_id + data from upload response)
curl -X POST http://localhost:5000/api/simulate \
  -H "Content-Type: application/json" \
  -d '{"data": {...parsed_data...}, "add_delays": true}'
```

---

## 📊 Simulation Logic

### Distance Formula
```
distance = √((x₂ - x₁)² + (y₂ - y₁)²)
```

### Assignment
Each package is assigned to the agent with the **shortest distance to the package's warehouse**.

### Delivery Route
```
Agent → Warehouse → Destination
```

### Efficiency Score
```
efficiency = total_distance / packages_delivered
```
Lower efficiency score = better performance.

---

## 📄 JSON Input Formats

### Format A (base_case.json)
```json
{
  "warehouses": [{"id": "W1", "location": [0, 0]}],
  "agents": [{"id": "A1", "location": [5, 5]}],
  "packages": [{"id": "P1", "warehouse_id": "W1", "destination": [30, 40]}]
}
```

### Format B (test_case_*.json)
```json
{
  "warehouses": {"W1": [0, 0], "W2": [50, 75]},
  "agents": {"A1": [5, 5], "A2": [60, 60]},
  "packages": [{"id": "P1", "warehouse": "W1", "destination": [30, 40]}]
}
```

Both formats are handled automatically.

---

## 📋 Report Output Format

```json
{
  "best_agent": "A1",
  "total_packages": 5,
  "total_delivered": 5,
  "generated_at": "2024-01-01T12:00:00",
  "agents": {
    "A1": {"packages_delivered": 2, "total_distance": 85.32, "efficiency": 42.66},
    "A2": {"packages_delivered": 2, "total_distance": 120.12, "efficiency": 60.06},
    "A3": {"packages_delivered": 1, "total_distance": 50.00, "efficiency": 50.00}
  }
}
```

---

## 🧪 Test Cases

The project includes 10 test case files + 1 base case, covering:
- 3–5 warehouses, 3–5 agents, 5–12 packages
- Both JSON formats
- Various coordinate distributions

Edge cases handled:
- Unknown warehouse ID in package → skipped with warning
- Empty warehouses/agents/packages → validation error
- Missing required keys → `422 Unprocessable Entity`
- Malformed JSON → `400 Bad Request`
- Duplicate IDs → last-write-wins (normalized map)

---

## 🌟 Bonus Features Implemented

- ✅ Random delivery delays (0–10 seconds)
- ✅ ASCII route visualization (W/A/D grid)
- ✅ Canvas coordinate map with route lines
- ✅ CSV export
- ✅ report.json download
- ✅ Dual JSON format support
- ✅ Client-side simulation (works without backend)

---

## 🔮 Future Improvements

- Agent capacity limits (max packages per trip)
- Multi-stop optimized routing (TSP approximation)
- Real-time delivery tracking with WebSockets
- Authentication / multi-user support
- Historical session comparison
- Map with real geographic coordinates
- Docker compose setup

---

## 📝 Evaluation Criteria Coverage

| Criteria | Implementation |
|----------|---------------|
| JSON parsing (10%) | `utils/json_parser.py` — handles both formats |
| Distance calculation (20%) | `utils/distance.py` — Euclidean formula |
| Agent-package assignment (25%) | `services/simulation_service.py` — nearest agent |
| Simulation & report (25%) | Full report with per-agent stats + best agent |
| Code clarity (10%) | Docstrings and comments throughout |
| Bonus (10%) | Delays, ASCII map, CSV export, dual format |
