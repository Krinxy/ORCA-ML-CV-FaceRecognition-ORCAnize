# Reference

Facts about ORCAnize, which organizes the weekly round (dates and check-in): platforms, files, endpoints, flows. For the pitch see the [README](../README.md), for setup [quicksetup.md](quicksetup.md).

## Terms

| Term | Meaning |
| --- | --- |
| Pseudonym | Technical term for the name a member picks at registration. The UI calls it "your nickname". No real names are stored |
| Check-in screen | The Check-in tab of the web app, shown at the door. There is no separate display. Only embeddings are stored, never images, so it shows no list of recent check-ins, only an anonymous count |
| Round | One weekly meeting: dates, sign-up and check-in. At most 2 meeting days per calendar week (`calendar.max_slots_per_week`). Statistics are per calendar week (KW), not per day |

## Meeting rules

These rules apply to every check-in, by camera and by website. They live in the `checkin` block of `config/config.yaml`.

| Rule | Setting | Meaning |
| --- | --- | --- |
| Day code | `checkin.meeting_code.required: true` | The day code is the meeting code word. Only people who were at the meeting know it, so it proves participation and gives a safe entry for that day. Length and validity: `auth.meeting_code` |
| Meeting days only | `checkin.only_on_meeting_days: true` | Check-in is open only on days with a meeting in the calendar, at most 2 per calendar week |
| Sign-up window | `checkin.signup_window_hours: 24` | People have 24 hours to sign up once for a meeting date. The nickname is then taken |

## Platforms

| Where | What |
| --- | --- |
| Raspberry Pi (arm64) | Target. Depth camera at the door and a small screen that shows the check-in page. The depth camera is not here yet (`ml.cameras` has `source: realsense`, pending) |
| PC | Development with a webcam (`source: webcam`, `device: /dev/video0`, or camera index `0` on Windows) |
| Desktop app | `ui/desktop/`: Photino.NET window onto the web UI, Windows, Linux and macOS |
| Docker | One Compose stack (`config/deploy/compose.yaml`) for PC and Pi. Docker passes USB cameras only on Linux, elsewhere run `ml` natively |

## Configuration files

Secrets are never values in YAML, only the name of an environment variable (`*_env`), read from `config/.env`.

| File | Controls |
| --- | --- |
| `config/config.yaml` | Mode (mock or live), service registry, bus, database, ML models and cameras, enrollment, check-in rules, feedback, privacy, roles, calendar, updates |
| `config/params.yaml` | ML hyperparameters: threshold, gallery, data split, preprocessing, augmentation |
| `config/routing.yaml` | Caddy: server name, rate limit, routes (`/orcanize/` to the UI, `/orcanize/api/` to the gateway) |
| `config/network.yaml` | Docker networks (`edge`, `core`, `vision`), published ports, camera passthrough, container hardening |
| `config/deploy/` | `compose.yaml`, Caddy, Mosquitto and PostgreSQL files |

## API

The gateway serves these endpoints. Through Caddy they live under `/orcanize/api/`.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Health check, used by the updater |
| `GET /api/version` | `current` tag, `latest` tag and `available` flag |
| `POST /api/v1/update/webhook` | Signed CI call (`X-Hub-Signature-256`, HMAC-SHA256). Answers 204 or 401. Records the newest tag |

The module routes `/api/v1/members`, `checkin`, `calendar` and `ranking` are registered in `config/config.yaml`.

## Contracts

Versioned JSON schemas in `contracts/`.

| Folder | Schemas | Used between |
| --- | --- | --- |
| `external/v1` | `join_prefill`, `recognition_feedback` | UI and API |
| `internal/v1` | `face_event`, `unknown_face` | ML and gateway, over the bus |

## Updates

CI builds the images and calls the signed webhook with the new tag. The gateway shows it at `/api/version`. The `orca-updater` executable on the Pi applies it (`apply <tag>`, `rollback`): pull, up, health check against `update.health_url` within `update.health_timeout_seconds`, and back to the previous tag if the check fails. Lint, tests and a smoke test run inside the Docker build. The automatic CI/CD workflow is documented but not built yet.

<img src="assets/diagrams/update-flow.svg" alt="Update flow from git tag to webhook, gateway, updater, health check and rollback" width="100%">

## Architecture

Containers on the Raspberry Pi. Caddy is the only published port. PlantUML sources (C4): `architecture/puml/`.

<img src="assets/diagrams/architecture.svg" alt="Architecture: clients, Caddy, UI, gateway with modules, PostgreSQL, MQTT bus, ML, depth camera and updater" width="100%">

## Recognition pipeline

The `rgb` approach is the one that runs today (`ml.embedder.approach`). `rgbd`, `depth_geometry` and `fusion` are registry entries for later (`docs/architecture/ml-dotnet.md`). The threshold in `config/params.yaml` is `null` until the evaluation has produced a value. Per-member prototypes: `recognition.gallery.max_prototypes: 5`.

<img src="assets/diagrams/recognition-pipeline.svg" alt="Recognition pipeline: frame, YuNet, crop and align, SFace backbone, 128-d embedding, cosine similarity against the gallery, threshold, known or unknown" width="100%">

## Metrics

The dashboard metrics are listed in `dashboard.metrics` (`config/config.yaml`). The two charts below use invented data. The sweep is the `sweep` command and `evaluate.sweep` in `config/params.yaml`.

<img src="assets/diagrams/metrics-mock.svg" alt="Mock metrics dashboard with invented data" width="100%">

<img src="assets/diagrams/resolution-sweep.svg" alt="Mock chart: recognition rate by face edge in px, one curve per JPEG quality" width="100%">

## Flows

<img src="assets/diagrams/checkin-flow.svg" alt="Check-in flow from camera frame to check-in event or discarded unknown face" width="100%">

<img src="assets/diagrams/registration-flow.svg" alt="Registration flow: QR link, phone form, capture, embedding, active pseudonym" width="100%">

<img src="assets/diagrams/privacy-dataflow.svg" alt="Data flow: what is stored, what is not, who may resolve a pseudonym" width="100%">

## Diagrams

| File | Source |
| --- | --- |
| `assets/diagrams/c1-context.svg`, `c2-container.svg`, `c3-component.svg`, `c3-component-ml.svg` | PlantUML (C4 stdlib) in `architecture/puml/`, theme in `orca-theme.puml`. The same blocks are in `architecture/c1-context.md`, `c2-container.md`, `c3-component.md` |
| `assets/diagrams/architecture.svg`, `recognition-pipeline.svg`, `banner.svg`, `checkin-flow.svg`, `registration-flow.svg`, `privacy-dataflow.svg`, `update-flow.svg`, `metrics-mock.svg`, `resolution-sweep.svg` | Hand-drawn SVG. `metrics-mock.svg` and `resolution-sweep.svg` show planned charts with invented data |

Render the C4 diagrams locally with a pinned image (no remote includes, no public server):

```sh
docker run --rm -v "$PWD/docs/architecture/puml:/data:ro" -v "$PWD/docs/assets/diagrams:/out" \
  plantuml/plantuml:1.2026.10 -tsvg -nometadata -o /out \
  /data/c1-context.puml /data/c2-container.puml /data/c3-component.puml /data/c3-component-ml.puml
```

The committed SVGs embed a Montserrat subset. A plain render falls back to the system font.

## Repository layout

| Folder | What it does | Read |
| --- | --- | --- |
| `app/` | Backend in C#: `gateway/` (single entry `/api`) and `services/` (members, checkin, calendar, ranking) | `docs/architecture/naming.md`, `docs/architecture/c3-component.md` |
| `ui/` | Frontend: `ui/web/` (Vite + React web app with the tabs Home, Check-in, Dates, Dashboard; Dates also shows the ranking) and `ui/desktop/` (Photino.NET window onto the web UI for Windows, Linux and macOS) | `docs/architecture/c2-container.md` |
| `ml/` | Face recognition in C# (ONNX Runtime): `inference/` runs on the Pi, `pipeline/01-ingest ... 07-evaluate` trains on the PC, `tests/` | `docs/architecture/ml-dotnet.md`, `docs/architecture/ml-pipeline.md` |
| `config/` | All tuning: `config.yaml`, `params.yaml`, `routing.yaml`, `network.yaml`, `deploy/` (compose, caddy, mosquitto), `env.example`, `lib/` (shared C#: settings and `SecretManager`) | comments inside the YAML files |
| `contracts/` | Versioned schemas: `external/v1` (UI and API), `internal/v1` (bus events) | `docs/architecture/naming.md` |
| `data/` | Local data, never in git | `docs/01-privacy/` |
| `docs/` | Quick setup, data protection (priority 01), architecture, C1 to C3 diagrams | `docs/index.md` |
| `tools/` | `bootstrap.sh` and `hooks/` (pre-commit, pre-push, header stamper) | `docs/quicksetup.md` |
