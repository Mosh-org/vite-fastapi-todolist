# Contributing

Thanks for contributing to this todo list app (React + Vite + Chakra UI frontend, FastAPI + Peewee + SQLite backend). This guide covers setup, running, testing, and adding endpoints. Agent-specific guidance lives in [CLAUDE.md](CLAUDE.md); the commands here are kept consistent with it.

## Prerequisites

- Python with [uv](https://docs.astral.sh/uv/) — use `uv`, **not** `pip`
- Node.js and npm
- Docker (optional, for the containerized stack)

## First-Time Setup

```bash
# Backend
cd backend
uv venv
uv pip install -r requirements.txt

# Frontend
cd frontend
npm install

# E2E — install the Playwright browser
cd e2e
uv run --with pytest --with pytest-playwright --with playwright --with requests \
  python -m playwright install chromium
```

## Running Locally

From the `backend/` directory:

```bash
# Backend (port 8000)
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Frontend (port 5173, or the next free port)
cd ../frontend && npm run dev
```

- API docs: http://localhost:8000/docs
- Frontend: http://localhost:5173
- The frontend reads `VITE_API_URL` (defaults to `http://localhost:8000`), and Vite proxies `/api/*` to the backend in development.

Other frontend commands:

```bash
cd frontend
npm run build      # Production build
npm run preview    # Preview the production build
```

Docker alternative:

```bash
docker-compose up --build  # Full stack with containers
docker-compose down        # Stop all services
```

## Testing

Run backend tests first, then E2E tests.

### Backend

```bash
cd backend
uv run pytest test_api.py -v                                  # All backend tests
uv run pytest test_api.py::TestTodoAPI::test_create_todo -v   # Single test
```

Backend tests use an in-memory SQLite database and the `test_db` and `client` fixtures. Cover both success and error cases.

### End-to-End

```bash
cd e2e
uv run --with pytest --with pytest-playwright --with playwright --with requests \
  python -m pytest test_todo_e2e.py -v                    # All E2E tests
uv run --with pytest --with pytest-playwright --with playwright --with requests \
  python -m pytest test_todo_e2e.py::TestTodoAppE2E::test_app_title -v  # Single test
```

Add `--headed` to watch the browser while debugging.

**Reserved ports:** E2E tests start their own isolated backend on port **8001** and frontend on port **5175**. Do not use 8001 or 5175 for anything else while E2E tests run. (The development servers use 8000 and 5173.)

E2E tests use the `cleanup_todos` fixture and `data-testid` selectors, and they monitor the browser console for JavaScript errors. Clean up test data so tests stay isolated.

## Adding a New API Endpoint

The backend is layered; work from the bottom up. Backend files are in `backend/`.

1. **Schema** — add Pydantic request/response models in `schemas.py`.
2. **Model** — if the data shape changes, update the Peewee models in `models.py` (restart the backend to recreate the DB).
3. **Repository** — add data-access methods to `TodoRepository` in `repositories.py`.
4. **Service** — add business logic to `TodoService` in `services.py`.
5. **Controller** — add handler methods to `TodoController` in `controllers.py`, translating errors (e.g. `TodoNotFoundException`) to HTTP responses.
6. **Route** — register the route in `main.py`, delegating to the controller.
7. **Tests** — add tests to `backend/test_api.py` for success and error cases, plus E2E coverage if the UI changes.

For frontend changes, also add the matching method to the frontend `TodoService` class and integrate it in the `useTodos` hook.

## Pull Requests

- Keep changes focused and follow the existing code style and layering.
- Make sure backend and E2E tests pass before opening a PR.
- Never commit secrets or build artifacts (`node_modules`, virtualenvs, `todo.db`).
