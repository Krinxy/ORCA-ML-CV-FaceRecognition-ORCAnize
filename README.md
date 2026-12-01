# ORCAnize

*ORCA Attendance Planner*

Opt-in attendance tracking by face recognition (depth camera on a Raspberry Pi) and meeting planning for ORCA - Open Robotic Club Ansbach. Status: scaffold plus a proof-of-concept spike for recognition (`ml/inference`). Hardware is not here yet.

## Journey through the repository

| Folder | What it does | Read |
| --- | --- | --- |
| `app/` | Backend in C#: `gateway/` (single entry `/api`) and `services/` (members, checkin, calendar, ranking) | `docs/architecture/naming.md`, `docs/architecture/c3-component.md` |
| `ui/` | Frontend. `ui/mock/` has rough HTML mocks (check-in, calendar, door display, ranking, registration, dashboard) until the design guide exists. `ui/desktop/` is a Photino.NET window onto the web UI for Windows, Linux and macOS | `docs/architecture/c2-container.md` |
| `ml/` | Face recognition in C# (ONNX Runtime): `inference/` runs on the Pi, `pipeline/01-ingest ... 07-evaluate` trains on the PC, `tests/` | `docs/architecture/ml-dotnet.md`, `docs/architecture/ml-pipeline.md` |
| `config/` | All tuning: `config.yaml`, `params.yaml`, `routing.yaml`, `network.yaml`, `deploy/` (compose, caddy, mosquitto), `env.example`, `lib/` (shared C#: settings and `SecretManager`) | comments inside the YAML files |
| `contracts/` | Versioned schemas: `external/v1` (UI and API), `internal/v1` (bus events) | `docs/architecture/naming.md` |
| `data/` | Local data, never in git | `docs/01-privacy/` |
| `docs/` | Quick setup, data protection (priority 01), architecture, C1 to C3 diagrams | `docs/index.md` |
| `tools/` | `bootstrap.sh` and `hooks/` (pre-commit, pre-push, header stamper) | `docs/quicksetup.md` |

## Start

`docs/quicksetup.md` (English). Platforms: Linux (Arch, Ubuntu, Debian, Mint), Raspberry Pi OS (arm64) and Windows 10/11 with Git for Windows and Docker Desktop. Only Linux has been tried so far.

## Run it

`./orca.cmd` (Windows: `orca`) builds the UI image and opens the mock at http://localhost:8080. Needs Docker only. Behind Caddy the stack is served at `http://orca.localhost/orcanize/`.

Updates: CI calls the signed webhook `/api/v1/update/webhook` with the new tag, the gateway shows it at `/api/version`, the `orca-updater` executable on the Pi applies it (`apply <tag>`, `rollback`). Login and IAM come later (Kubernetes).

## Principles

- One entry point (`gateway`), modules start embedded and can move into their own containers. No images are stored, only feature vectors. Consent and the right to be forgotten are mandatory. Database, bus and ML are never exposed, only Caddy is. Everything is built inside the Docker image, lint, tests and a smoke test run during the build.

## License

PolyForm Noncommercial 1.0.0 (`LICENSE`). Every source file carries a header with the GitHub name of its author. The license does not replace the consent of the people whose data is processed (`docs/01-privacy/`).
