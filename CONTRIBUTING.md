# Contributing

Thanks for helping improve this project. The basic workflow is below.

## 1. Create a branch

```bash
git checkout -b my-feature-branch
```

## 2. Set up

Backend (uses [uv](https://docs.astral.sh/uv/), not pip):

```bash
cd backend
uv venv
uv pip install -r requirements.txt
```

Frontend:

```bash
cd frontend
npm install
```

## 3. Run the tests

Backend tests, from `backend/`:

```bash
uv run pytest test_api.py -v
```

End-to-end tests, from `e2e/`. First install the Playwright browser (once):

```bash
uv run --with pytest --with pytest-playwright --with playwright --with requests \
  python -m playwright install chromium
```

Then run the tests:

```bash
uv run --with pytest --with pytest-playwright --with playwright --with requests \
  python -m pytest test_todo_e2e.py -v
```

The E2E tests start their own isolated backend (port 8001) and frontend (port 5175). Keep ports 8001 and 5175 free while they run. See `CLAUDE.md` for more detail.

## 4. Open a pull request

Commit your changes, push your branch, and open a pull request describing what you changed and why. Make sure the backend and E2E tests pass first.
