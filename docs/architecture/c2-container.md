---
status: draft
tags: [c4, c2]
---
# C2 Container

Containers on the Raspberry Pi. Networks: `edge`, `core` (internal), `vision` (internal). Previous: [[c1-context]]. Next level: [[c3-component]].

```plantuml
@startuml
!include <C4/C4_Container>
Person(user, "User", "Member, guest, moderator, admin")
System_Ext(cam, "Depth camera", "USB")
System_Boundary(pi, "Raspberry Pi") {
  Container(proxy, "Caddy", "Caddy", "TLS, rate limit, only published port")
  Container(ui, "UI", "ui/web, Vite + React", "Web app with the tabs Home, Check-in, Dates, Ranking, Dashboard")
  Container(gw, "Gateway", "C# / app/gateway", "Entry /api, auth, registry; modules members, checkin, calendar, ranking embedded")
  Container(ml, "ML", "C# ONNX Runtime / ml/", "Detection, embedding, liveness; bus access only")
  ContainerQueue(bus, "Bus", "Mosquitto MQTT", "face_event, checkin_event")
  ContainerDb(db, "Database", "PostgreSQL", "Members, check-ins, meetings, embeddings")
}
Rel(user, proxy, "HTTPS")
Rel(proxy, ui, "/")
Rel(proxy, gw, "/api")
Rel(cam, ml, "Device file", "USB")
Rel(ml, bus, "face_event", "MQTT")
Rel(gw, bus, "subscribes", "MQTT")
Rel(gw, db, "reads/writes", "SQL")
Rel(gw, bus, "Enrollment request with 2 images, in memory only", "MQTT")
@enduml
```
