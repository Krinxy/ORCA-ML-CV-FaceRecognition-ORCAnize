# Structure and decisions

```
app/gateway/            Entry: /api/health, /api/v1/<module>, auth, registry
app/services/<name>/src/ Runner, operators, helper, utils, mapper, repository (see naming.md)
app/services/members/   Members, roles, consent, enrollment, deletion
app/services/checkin/   Check-in/out from ML events, meeting code, confirmation
app/services/calendar/  Meeting planner (timetable import, slot search)
app/services/ranking/   Evaluation, pseudonymized ranking
ui/                     Frontend
ml/                     Recognition: detect, embed, classify, liveness, training
config/                 config.yaml, routing.yaml, network.yaml
contracts/external/v1/  Schemas UI <-> gateway
contracts/internal/v1/  Schemas for events between services (bus)
```

## contracts

One place for all schemas. `external` is everything a client sees. `internal` are bus events. A new version means a new folder (`v2`), `v1` stays until it is retired.

## Networks

`edge` (Caddy, ui, gateway), `core` (gateway, db, bus, internal), `vision` (ml, bus, internal). Only Caddy is published on the host.

## Decisions (to be confirmed)

| Topic | Decision | Reason |
| --- | --- | --- |
| Services | C#, Rust at the load limit | Owner request, CaI names Java/Rust |
| Bus | Mosquitto (MQTT), exchangeable via registry | approx. 5 MB RAM |
| DB | PostgreSQL, endpoint swappable via config | persistent, can be moved out |
| Proxy | Caddy | Owner request, simple config, automatic HTTPS |
| ML | Python/ONNX in `ml/` | CV ecosystem, readable for students |

## Recognition: softmax or embedding

A pure softmax classifier must be retrained for every new member and rejects "unknown person" poorly. Proposal: pretrained embedding model, store 3 captures per member (front, left, right) as vectors, compare via a cosine threshold. A softmax head (e.g. ArcFace) stays as a retraining option in `ml/` via `classifier.kind`. Open: Owner decision.

## Meeting planner (concept)

Timetable entries per group (KIK, AKI, APR, AWM, WIN) are matched against free slots for the next 28 days. A slot must be free for the founder role first. The slot with the most free members is chosen. If no slot covers all groups, two complementary slots are searched.

## Open

Design guide, colors, logo, guidelines (not started).
