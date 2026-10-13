# 🍽️ PlateStock: Smart Inventory Management System

A full-stack inventory management platform purpose-built for institutional kitchens (hospitals, universities, corporate cafeterias). The system combines traditional inventory tracking with four AI-powered features to reduce waste, predict demand, optimize purchasing, and ensure food safety compliance.

---

## Overview

This application provides end-to-end kitchen inventory management enhanced by AI capabilities powered by the Groq API:

1. **AI Demand Forecasting** -- Predicts future ingredient consumption based on historical usage patterns, seasonal trends, and event schedules so kitchens can order the right quantities at the right time.
2. **Smart Reorder Suggestions** -- Analyzes current stock levels, lead times, and predicted demand to generate intelligent reorder recommendations, preventing both stockouts and over-ordering.
3. **Waste Pattern Analysis** -- Identifies recurring waste patterns across ingredients, meal periods, and days of the week, then suggests actionable strategies to minimize food waste.
4. **Expiry & Safety Alerts** -- Monitors expiration dates and storage conditions in real time, issuing prioritized alerts and suggesting usage plans for items approaching their shelf-life limits.

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18, Vite, TypeScript, Tailwind CSS |
| Backend     | Python 3.11+, FastAPI, SQLAlchemy 2.0, Alembic |
| Database    | PostgreSQL 16                       |
| AI Provider | Groq API (LLaMA models)            |
| Auth        | JWT (python-jose) + bcrypt          |
| Testing     | pytest (backend), Vitest (frontend) |
| Containers  | Docker & Docker Compose (optional)  |

---

## Prerequisites

- **Python** 3.11 or higher
- **Node.js** 18 or higher (with npm)
- **PostgreSQL** 16 (installed locally **or** via Docker)
- **Docker & Docker Compose** (optional -- only needed if you prefer containerized PostgreSQL)
- **Groq API Key** (free tier available at [console.groq.com](https://console.groq.com))

---

## Quick Start

### 1. Clone the Repository

```powershell
git clone <repository-url>
cd kitchen
```

### 2. Database Setup

You have two options: Docker (recommended) or manual PostgreSQL.

#### Option A -- Docker (Recommended)

```powershell
# Start the PostgreSQL container
docker compose up -d db

# Verify the container is running and healthy
docker compose ps
```

The database will be available at `localhost:5432` with the credentials defined in `docker-compose.yml`.

#### Option B -- Manual PostgreSQL

```powershell
# Open a PostgreSQL shell (adjust path if needed)
psql -U postgres

# Inside the psql shell, run:
CREATE USER kitchen_user WITH PASSWORD 'kitchen_pass_dev';
CREATE DATABASE kitchen_inventory OWNER kitchen_user;
GRANT ALL PRIVILEGES ON DATABASE kitchen_inventory TO kitchen_user;
\q
```

### 3. Backend Setup

```powershell
# Navigate to the backend directory
cd backend

# Create a Python virtual environment
python -m venv venv

# Activate the virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Copy the example environment file and edit as needed
Copy-Item .env.example .env
# Edit .env to set your GROQ_API_KEY and verify database credentials

# Run database migrations
alembic upgrade head

# Seed the database with demo data
python -m app.seed

# Start the backend development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend API will be running at **http://localhost:8000**.

### 4. Frontend Setup

Open a new terminal:

```powershell
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Copy the example environment file
Copy-Item .env.example .env

# Start the frontend development server
npm run dev
```

The frontend will be running at **http://localhost:5173**.

---

## Environment Variables

Each component has its own `.env.example` file documenting all required and optional variables.

### Backend (`backend/.env.example`)

| Variable            | Description                        | Default                                       |
|---------------------|------------------------------------|-----------------------------------------------|
| `DATABASE_URL`      | PostgreSQL connection string       | `postgresql://kitchen_user:kitchen_pass_dev@localhost:5432/kitchen_inventory` |
| `SECRET_KEY`        | JWT signing key                    | *(generate a strong random string)*           |
| `GROQ_API_KEY`      | Groq API key for AI features       | *(required for AI features)*                  |
| `GROQ_MODEL`        | Groq model identifier              | `llama-3.1-70b-versatile`                     |
| `CORS_ORIGINS`      | Allowed CORS origins               | `http://localhost:5173`                        |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT token lifetime        | `30`                                          |

### Frontend (`frontend/.env.example`)

| Variable        | Description            | Default                   |
|-----------------|------------------------|---------------------------|
| `VITE_API_URL`  | Backend API base URL   | `http://localhost:8000`   |

---

## Demo Credentials

After seeding the database, the following accounts are available:

| Role  | Email                  | Password       |
|-------|------------------------|----------------|
| Admin | `admin@kitchen.local`  | `admin123dev`  |
| Staff | `staff@kitchen.local`  | `staff123dev`  |

> **Note:** These credentials are for local development only. Never use them in production.

---

## API Documentation

FastAPI generates interactive API documentation automatically:

- **Swagger UI:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc:** [http://localhost:8000/redoc](http://localhost:8000/redoc)

Authenticate via the "Authorize" button using the demo credentials above.

---

## Project Structure

```
kitchen/
├── backend/
│   ├── app/
│   │   ├── api/              # Route handlers
│   │   │   └── v1/           # API v1 endpoints
│   │   ├── core/             # Config, security, dependencies
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── services/         # Business logic & AI integration
│   │   ├── seed.py           # Database seeding script
│   │   └── main.py           # FastAPI application entry point
│   ├── alembic/              # Database migration scripts
│   ├── tests/                # Backend test suite
│   ├── alembic.ini           # Alembic configuration
│   ├── requirements.txt      # Python dependencies
│   └── .env.example          # Environment variable template
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Page-level components
│   │   ├── services/         # API client & utilities
│   │   ├── hooks/            # Custom React hooks
│   │   ├── types/            # TypeScript type definitions
│   │   ├── context/          # React context providers
│   │   └── App.tsx           # Root application component
│   ├── public/               # Static assets
│   ├── index.html            # HTML entry point
│   ├── vite.config.ts        # Vite configuration
│   ├── tailwind.config.js    # Tailwind CSS configuration
│   ├── tsconfig.json         # TypeScript configuration
│   ├── package.json          # Node.js dependencies
│   └── .env.example          # Environment variable template
├── docker-compose.yml        # Docker services configuration
├── .gitignore                # Git ignore rules
└── README.md                 # This file
```

---

## AI Features

All AI features are powered by the [Groq API](https://groq.com/) and are accessed through the backend service layer. They require a valid `GROQ_API_KEY` in the backend `.env` file.

### Demand Forecasting

Analyzes historical consumption records to predict future ingredient needs. Factors considered include:

- Day-of-week and seasonal usage patterns
- Upcoming scheduled events or menu changes
- Historical variance and trend direction

### Smart Reorder Suggestions

Generates purchase recommendations by combining:

- Current stock levels and minimum thresholds
- Supplier lead times
- Forecasted demand for the upcoming period
- Budget constraints and bulk pricing tiers

### Waste Pattern Analysis

Processes waste logs to surface actionable insights:

- Identifies ingredients with highest waste-to-usage ratios
- Detects time-based waste patterns (specific days, meal periods)
- Suggests portion adjustments, menu modifications, or storage changes

### Expiry & Safety Alerts

Continuously monitors inventory for food safety risks:

- Tiered alerts (critical, warning, informational) based on days to expiry
- Prioritized usage suggestions for items nearing expiration
- Storage condition monitoring and compliance checks

---

## Running Tests

### Backend Tests

```powershell
cd backend
.\venv\Scripts\Activate.ps1
pytest -v
```

To run with coverage:

```powershell
pytest --cov=app --cov-report=html
```

### Frontend Tests

```powershell
cd frontend
npm run test
```

To run with coverage:

```powershell
npm run test -- --coverage
```

---

## Team Collaboration

### Branching Strategy

This project follows a simplified Git Flow:

- `main` -- production-ready code
- `develop` -- integration branch for features
- `feature/<name>` -- individual feature branches
- `fix/<name>` -- bug fix branches

### Development Workflow

1. Create a feature branch from `develop`:
   ```powershell
   git checkout develop
   git pull origin develop
   git checkout -b feature/your-feature-name
   ```
2. Make your changes and commit with descriptive messages.
3. Push your branch and open a Pull Request targeting `develop`.
4. Request a code review from at least one team member.
5. After approval, merge via squash-and-merge.

### Code Style

- **Backend:** Follow PEP 8. Use type hints for all function signatures.
- **Frontend:** Follow the ESLint and Prettier configurations included in the project.
- Run linters before committing:
  ```powershell
  # Backend
  cd backend && ruff check .

  # Frontend
  cd frontend && npm run lint
  ```

---

## Known Limitations

- **AI features require network access** -- The Groq API is cloud-based; AI features will not function offline.
- **Single-kitchen scope** -- The current data model supports one kitchen. Multi-site support is planned for a future release.
- **No real-time sync** -- Changes made by one user are visible to others on the next page load or data fetch; WebSocket-based live updates are not yet implemented.
- **Demo seed data only** -- The seeded database contains synthetic data for demonstration purposes and does not reflect real inventory.
- **No file/image uploads** -- Invoice scanning, receipt photo uploads, and barcode scanning are not yet supported.

---

## License

This project is licensed under the [MIT License](LICENSE).
