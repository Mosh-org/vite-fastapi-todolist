# Dependency License Notes

This document lists the **direct** dependencies of this project and their SPDX license identifiers.

> **This repository has no `LICENSE` file.** No license is granted for the project's own code by this document; these notes only describe the licenses of third-party dependencies.

## How the data was verified

Licenses were taken from package registry metadata (npm registry `license` field and PyPI `license_expression` / `license` / classifier fields) for both the declared minimum versions and the latest releases, plus the `LICENSE` and `README.md` shipped in the `react-icons` package. Transitive dependencies are not enumerated here.

**Result:** all direct dependencies are under permissive licenses (MIT, BSD-3-Clause, Apache-2.0). No non-permissive license applies to a direct dependency, with the one `react-icons` caveat described below.

## Backend (`backend/requirements.txt`)

| Package | Declared | SPDX license |
| --- | --- | --- |
| fastapi | `>=0.115.0` | MIT |
| uvicorn (`[standard]` extra) | `>=0.30.0` | BSD-3-Clause |
| peewee | `>=3.17.0` | MIT |
| pydantic | `>=2.9.0` | MIT |
| pytest | `>=8.0.0` | MIT |
| httpx | `>=0.27.0` | BSD-3-Clause |
| python-multipart | `>=0.0.9` | Apache-2.0 |

The `uvicorn[standard]` extra pulls in additional packages (transitive, not covered here).

## Frontend (`frontend/package.json`)

### dependencies

| Package | Declared | SPDX license |
| --- | --- | --- |
| @chakra-ui/icons | `^2.2.4` | MIT |
| @chakra-ui/react | `^2.10.9` | MIT |
| @emotion/react | `^11.14.0` | MIT |
| @emotion/styled | `^11.14.1` | MIT |
| @tailwindcss/postcss | `^4.1.12` | MIT |
| @tanstack/react-query | `^5.85.6` | MIT |
| autoprefixer | `^10.4.21` | MIT |
| framer-motion | `^6.5.1` | MIT |
| postcss | `^8.5.6` | MIT |
| react | `^18.2.0` | MIT |
| react-dom | `^18.2.0` | MIT |
| react-icons | `^5.5.0` | MIT (package itself; bundled icon sets vary, see below) |
| tailwindcss | `^4.1.12` | MIT |

### devDependencies

| Package | Declared | SPDX license |
| --- | --- | --- |
| @playwright/test | `^1.40.0` | Apache-2.0 |
| @types/react | `^18.2.43` | MIT |
| @types/react-dom | `^18.2.17` | MIT |
| @vitejs/plugin-react | `^4.2.1` | MIT |
| vite | `^7.1.4` | MIT |

### `react-icons` bundled icon sets

The `react-icons` package code is MIT (Copyright 2018 kamijin_fanta), but its `LICENSE` states that icons are taken from other projects and **each icon set keeps its own license**. Per the `react-icons` 5.5.0 README / `LICENSE`:

| Icon set | License |
| --- | --- |
| Ant Design Icons, Bootstrap Icons, BoxIcons, css.gg, Devicons, Feather, Flat Color Icons, Github Octicons, Heroicons 1 & 2, Icons8 Line Awesome, Ionicons 4 & 5, Phosphor, Radix Icons, Simple Line Icons, Tabler, Themify | MIT |
| Material Design icons, Remix Icon, Grommet-Icons | Apache-2.0 |
| Lucide | ISC |
| Font Awesome 5, Font Awesome 6, IcoMoon Free, VS Code Icons | **CC-BY-4.0** (attribution required) |
| Game Icons | **CC-BY-3.0** (attribution required) |
| Typicons | **CC-BY-SA-3.0** (attribution and share-alike) |
| Circum Icons | **MPL-2.0** (file-level copyleft) |
| Weather Icons | **OFL-1.1** (SIL Open Font License) |
| Simple Icons | CC0-1.0 |

**Flagged as non-permissive/attribution-bearing:** CC-BY-3.0/4.0, CC-BY-SA-3.0, MPL-2.0 and OFL-1.1 sets. Importing icons from these sets would impose their terms.

**What this project uses:** the only import is `react-icons/io5` (`IoAdd`, `IoTrash`, `IoCreate`, `IoCheckmark`, `IoClose` in `frontend/src`), i.e. **Ionicons 5, MIT**. No flagged icon set is currently used, and bundlers tree-shake unused sets from the build output. Re-check this table if icons from other sets are added.

## E2E tooling (`e2e/pyproject.toml`)

`e2e/pyproject.toml` currently declares **no dependency list** (it only holds `[tool.pytest.ini_options]`). The E2E dependencies below are not pinned anywhere; they come from the `uv run --with ...` command documented in `CLAUDE.md`, and are documented here with that caveat.

| Package | Source | SPDX license |
| --- | --- | --- |
| pytest | `uv run --with pytest` | MIT |
| pytest-playwright | `uv run --with pytest-playwright` | Apache-2.0 |
| playwright (Python) | `uv run --with playwright` | Apache-2.0 |
| requests | `uv run --with requests` | Apache-2.0 |

Playwright downloads Chromium via `playwright install chromium`; browser binaries carry their own licenses (Chromium: BSD-3-Clause and others) and are not covered by the package metadata above.
