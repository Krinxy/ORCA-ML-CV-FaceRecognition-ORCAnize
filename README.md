<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/brand/orca-full-light.png">
  <img src="docs/assets/brand/orca-full.png" alt="ORCA - Open Robotics Club Ansbach" width="360">
</picture>

# ORCAnize

**Face-recognition attendance for ORCA. Opt-in, no images stored.**

[![License](https://img.shields.io/badge/license-PolyForm%20Noncommercial-1195A4?style=flat-square&labelColor=0B1A2E)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/Krinxy/ORCA-ML-CV-FaceRecognition-ORCAnize/ci.yml?branch=main&style=flat-square&label=CI&labelColor=0B1A2E&color=1195A4)](https://github.com/Krinxy/ORCA-ML-CV-FaceRecognition-ORCAnize/actions/workflows/ci.yml)
![arm64 ready](https://img.shields.io/badge/arm64-ready-1195A4?style=flat-square&labelColor=0B1A2E)
![Docker](https://img.shields.io/badge/docker-compose-1195A4?style=flat-square&labelColor=0B1A2E&logo=docker&logoColor=F5F6F3)
![.NET 10](https://img.shields.io/badge/.NET-10-1195A4?style=flat-square&labelColor=0B1A2E&logo=dotnet&logoColor=F5F6F3)

</div>

| Start page | Check-in | Door display |
| --- | --- | --- |
| <img src="docs/assets/screenshots/index.png" alt="Start page with six tiles"> | <img src="docs/assets/screenshots/checkin.png" alt="Check-in camera area with face box"> | <img src="docs/assets/screenshots/display.png" alt="Door display asking if you are a3f9"> |
| Entry to every page | Live decisions, pseudonyms only | Confirmation and QR for new members |

The screenshots show the HTML mock in `ui/mock/` with invented data.

## What it does

- Recognises members at the door with a depth camera on a Raspberry Pi and checks them in.
- Plans meetings: calendar, sign-ups and a ranking of pseudonyms.
- Registers new members by QR code, with consent and a pseudonym instead of a real name.
- Keeps everything in one stack that runs from a single command, on a PC or on the Pi (arm64).

Status: scaffold plus a proof-of-concept spike for recognition (`ml/inference`). The depth camera hardware is not here yet.

## Run it

```sh
./orca.cmd        # Windows: orca
```

Needs Docker only. It builds the UI image and opens the mock at http://localhost:8080. Behind Caddy the stack is served at http://orca.localhost/orcanize/. First-time setup for Linux (Arch, Ubuntu, Debian, Mint), Raspberry Pi OS (arm64) and Windows 10/11: [`docs/quicksetup.md`](docs/quicksetup.md). Only Linux has been tried so far.

## How it works

One entry point (`gateway`); modules start embedded and can move into their own containers later. Only Caddy is published. Details: [`docs/architecture/c2-container.md`](docs/architecture/c2-container.md).

```mermaid
flowchart LR
  user([User]) -->|HTTPS| caddy[Caddy]
  caddy -->|/| ui[UI]
  caddy -->|/api| gw[Gateway, C#]
  cam([Depth camera]) -->|USB| ml[ML, ONNX Runtime]
  ml -->|face_event| bus[(Mosquitto MQTT)]
  gw <-->|events| bus
  gw -->|SQL| db[(PostgreSQL)]
```

> [!IMPORTANT]
> Privacy comes first (`docs/01-privacy/`).
> - No images are stored or used for training, only feature vectors.
> - Only members who consented are captured. Unknown faces are discarded at once.
> - The right to be forgotten works in the UI and over the API.
> - Only pseudonyms are stored. Only admin and moderator can resolve one.
> - Database, bus and ML are never published. The camera goes only to the ML container.

## Repository tour

| Folder | What it does | Read |
| --- | --- | --- |
| `app/` | Backend in C#: `gateway/` (single entry `/api`) and `services/` (members, checkin, calendar, ranking) | `docs/architecture/naming.md`, `docs/architecture/c3-component.md` |
| `ui/` | Frontend. `ui/mock/` has the HTML mocks in the ORCA look (check-in, calendar, door display, ranking, registration, dashboard). `ui/desktop/` is a Photino.NET window onto the web UI for Windows, Linux and macOS | `docs/architecture/c2-container.md` |
| `ml/` | Face recognition in C# (ONNX Runtime): `inference/` runs on the Pi, `pipeline/01-ingest ... 07-evaluate` trains on the PC, `tests/` | `docs/architecture/ml-dotnet.md`, `docs/architecture/ml-pipeline.md` |
| `config/` | All tuning: `config.yaml`, `params.yaml`, `routing.yaml`, `network.yaml`, `deploy/` (compose, caddy, mosquitto), `env.example`, `lib/` (shared C#: settings and `SecretManager`) | comments inside the YAML files |
| `contracts/` | Versioned schemas: `external/v1` (UI and API), `internal/v1` (bus events) | `docs/architecture/naming.md` |
| `data/` | Local data, never in git | `docs/01-privacy/` |
| `docs/` | Quick setup, data protection (priority 01), architecture, C1 to C3 diagrams | `docs/index.md` |
| `tools/` | `bootstrap.sh` and `hooks/` (pre-commit, pre-push, header stamper) | `docs/quicksetup.md` |

<details>
<summary>Updates and webhook</summary>

CI calls the signed webhook `/api/v1/update/webhook` with the new tag. The gateway shows it at `/api/version`, and the `orca-updater` executable on the Pi applies it (`apply <tag>`, `rollback`). Login and IAM come later (Kubernetes).

Everything is built inside the Docker image: lint, tests and a smoke test run during the build. The commit rules are not part of this repo: nothing is committed or pushed without the owners' approval.

</details>

## License

PolyForm Noncommercial 1.0.0 (`LICENSE`). Every source file carries a header with the GitHub name of its author. The license does not replace the consent of the people whose data is processed (`docs/01-privacy/`).

<p align="right"><img src="docs/assets/brand/orca-wordmark-50.png" alt="ORCA" width="120"></p>
