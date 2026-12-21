# Dependency License Notes

Licenses of the direct dependencies declared in `backend/requirements.txt` and
`frontend/package.json`. Each license was checked against the package registry
metadata (PyPI / npm, latest release). Transitive dependencies are not listed
individually, except the extras pulled in by `uvicorn[standard]`.

**Result: all direct dependencies are permissive (MIT, BSD-3-Clause or
Apache-2.0). No non-permissive licenses were found.**

## Backend (`backend/requirements.txt`)

| Package | Version spec | License |
| --- | --- | --- |
| fastapi | `>=0.115.0` | MIT |
| uvicorn[standard] | `>=0.30.0` | BSD-3-Clause |
| peewee | `>=3.17.0` | MIT (see note) |
| pydantic | `>=2.9.0` | MIT |
| pytest | `>=8.0.0` | MIT |
| httpx | `>=0.27.0` | BSD-3-Clause |
| python-multipart | `>=0.0.9` | Apache-2.0 |

Notes:
- **peewee**: PyPI metadata carries no license field. The MIT license was
  confirmed from the `LICENSE` file in the upstream repository
  (https://github.com/coleifer/peewee).
- **uvicorn[standard]** extras: httptools (MIT), python-dotenv (BSD-3-Clause),
  PyYAML (MIT), uvloop (Apache-2.0 / MIT, non-Windows only), watchfiles (MIT),
  websockets (BSD-3-Clause). All permissive.

## Frontend (`frontend/package.json`)

### dependencies

| Package | Version spec | License |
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
| react-icons | `^5.5.0` | MIT (see note) |
| tailwindcss | `^4.1.12` | MIT |

### devDependencies

| Package | Version spec | License |
| --- | --- | --- |
| @playwright/test | `^1.40.0` | Apache-2.0 |
| @types/react | `^18.2.43` | MIT |
| @types/react-dom | `^18.2.17` | MIT |
| @vitejs/plugin-react | `^4.2.1` | MIT |
| vite | `^7.1.4` | MIT |

Note: **react-icons** is declared MIT, but it bundles icon sets that each carry
their own license (e.g. CC BY 4.0 for Font Awesome icons, Apache-2.0 for
Material Design icons). See https://github.com/react-icons/react-icons for the
per-set list if attribution matters for distribution.
