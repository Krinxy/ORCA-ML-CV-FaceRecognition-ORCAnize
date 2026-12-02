---
status: draft
tags: [c4, c3]
---
# C3 Component

Two containers from [[c2-container]]: Gateway and ML.

## Gateway (app/gateway)

```plantuml
@startuml
!include <C4/C4_Component>
Container_Boundary(gw, "Gateway (app/gateway)") {
  Component(router, "Router", "C#", "/api/health, /api/v1/<modul>")
  Component(auth, "AuthGuard", "C#", "Rolle: admin, moderator, member, guest, external")
  Component(registry, "ModuleRegistry", "C#", "resolves modules from config/config.yaml (embedded or container)")
  Component(members, "Members", "C#", "Pseudonym (nickname in the UI), consent, deletion")
  Component(checkin, "Checkin", "C#", "Face events, day code, confirmation")
  Component(calendar, "Calendar", "C#", "Slot search, groups, languages")
  Component(ranking, "Ranking", "C#", "HMAC pseudonym, evaluation")
  Component(repo, "Repositories", "C#", "get_/set_/add_ auf PostgreSQL")
}
Rel(router, auth, "checks")
Rel(router, registry, "routes")
Rel(registry, members, "")
Rel(registry, checkin, "")
Rel(registry, calendar, "")
Rel(registry, ranking, "")
Rel(checkin, repo, "")
Rel(members, repo, "")
@enduml
```

## ML (ml)

```plantuml
@startuml
!include <C4/C4_Component>
Container_Boundary(ml, "ML (ml/inference)") {
  Component(capture, "CameraSource", "C#", "30 fps capture, 5 fps inference, mock = video file")
  Component(detect, "Detector", "ONNX", "Registry: imported or custom")
  Component(depth, "DepthAnalyzer", "C#", "Liveness, depth features")
  Component(embed, "Embedder", "ONNX", "Registry: rgb, rgbd, depth")
  Component(gallery, "Gallery", "C#", "Prototypes per member, cosine, unknown = new_person")
  Component(pub, "EventPublisher", "C#", "face_event on the bus")
}
Rel(capture, detect, "Frame")
Rel(detect, depth, "Face")
Rel(depth, embed, "RGB and depth")
Rel(embed, gallery, "Vector")
Rel(gallery, pub, "Match or new_person")
@enduml
```
