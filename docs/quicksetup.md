# Quick setup

1. **Clone, then run** `sh tools/bootstrap.sh` (Windows: Git Bash). It sets the git hooks, creates `config/.env` from `config/env.example` (read through the `SecretManager`, provider `env | file | aws` in `config/config.yaml`) and checks .NET and Docker. Then set your name: `git config github.user <your-github-name>` (it becomes the `Author` in every file header).
2. **Install** the .NET SDK 10 and Docker (Docker Desktop on Windows).
3. **Fetch the models**: `cd ml/inference && dotnet run -- fetch-models`. It downloads the face detector (YuNet) and the embedding model (SFace, 38 MB) from the `url` in `config/config.yaml`, checks `sha256` and `max_mb`, and writes to `data/models/` (never in git). To swap a model change `file`, `url`, `sha256` and `preprocess` under `ml.approaches`, then run `fetch-models`; enrolled people must enroll again.
4. **Enroll and recognize** with the PC webcam: `cd ml/inference && dotnet run -- enroll <pseudonym> webcam`, then `dotnet run -- recognize webcam`. More commands: `list`, `forget <pseudonym>`, `sweep` (from which resolution or compression a person is no longer recognized). On Windows set `device: 0` in `config/config.yaml`.
5. **Build the image** (lint, tests and smoke test run inside): `docker build -f ml/inference/Dockerfile -t orca-ml:dev .`
6. **Web UI for development**: `cd ui/web && npm install && npm run dev`. The Docker route is `./orca.cmd`, then http://localhost:8080.
7. **Run the stack**: `docker compose -f config/deploy/compose.yaml --env-file config/.env up` (not tested yet).

## Hooks

- `pre-commit`: author, header, no data/models in git, UTF-8/LF, YAML, ruff, gitleaks, `dotnet format`, build, tests. Writes `output/reports/latest-commit.md`.
- `pre-push`: everything above plus the tests of all projects. A push is blocked until all of it is green. The CI builds and scans the images; set `ORCA_CHECK_IMAGES=1` to build them locally before a push. Report: `output/reports/latest-push.md`.

The threshold in `config/params.yaml` is `null` on purpose: without a value only the similarity is shown, no decision is made.

Open until the hardware arrives: Pi model and RAM, camera type, memory limits.
