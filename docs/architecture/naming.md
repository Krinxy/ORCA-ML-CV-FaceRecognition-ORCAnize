# Naming and layout

Standard: Code as Infrastructure. English everywhere in code and config.

## Root (kept minimal)

| Path | Why it must be in the root |
| --- | --- |
| `.editorconfig` | editors and `dotnet format` only look upwards from the source file, so it cannot live in `config/` |
| `.gitignore`, `.gitattributes`, `.dockerignore` | git and docker read them from the root (`.gitattributes` keeps LF line endings on Windows) |
| `Directory.Build.props` | one lint and analyzer ruleset for every C# project, MSBuild only looks upwards |
| `ORCA.slnx` | solution file so the IDE (VS Code C# Dev Kit, Rider) and `dotnet build` see all projects |
| `LICENSE`, `README.md` | convention |

Everything else lives in a department folder. Hooks are in `tools/hooks/`, the header marker is `config/source-headers`, secrets are `config/.env`.

## Service layout (`app/<service>/`, `ml/inference/`)

```
src/
  <Name>Service.cs   the orchestrator, the only file next to the folders: it receives the call and delegates (like gateway/main)
  operators/         real variants behind an interface, one class per file (sources, providers, commands, embedders)
  helper/            stateful helpers: registries, repositories, clients, settings, secrets
  utils/             pure transformations without state (preprocessing, mapping)
  dto/               plain records (only inside a department, shared contracts live in contracts/)
tests/               mirrors src/
```

Rules: one class per file, class names are nouns, methods are verbs, folders are lowercase (as in Code as Infrastructure for Python), no logic in the orchestrator beyond choosing the pipeline through a registry. Orchestrators: `GatewayService.cs`, `MembersService.cs`, `CheckinService.cs`, `CalendarService.cs`, `RankingService.cs`, `InferenceService.cs`. The service ones are skeletons (health, routing for the gateway) until real logic arrives.

## Contracts

`contracts/external/v1` (UI and API) and `contracts/internal/v1` (bus events). A breaking change creates `v2`, `v1` stays until it is retired.

## ML

Shared code (settings, `SecretManager` with providers env, file, aws) lives in `config/lib` as its own package `Orca.Config`, used by `ml/inference` and `app/`.

`ml/inference` (live camera and embedding runtime on the Pi), `ml/pipeline/01-ingest ... 07-evaluate` (reserved for a future optional offline workflow; number = stage order), `ml/tests`.
