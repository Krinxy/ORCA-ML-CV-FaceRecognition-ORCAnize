---
status: draft
tags: [c4, c1]
---
# C1 Context

Who uses the ORCA Attendance Planner and which systems it talks to. Next level: [[c2-container]].

```plantuml
@startuml
!include <C4/C4_Context>
Person(member, "Member", "Has consented, is recognized, sees ranking and meetings")
Person(guest, "Guest / External", "Signs in with the day code, reported separately")
Person(mod, "Moderator / Admin", "Sets the day code, confirms attendance, resolves nicknames (pseudonyms)")
System(system, "ORCA Attendance Planner", "Organizes the weekly round: dates, check-in via depth camera, ranking")
System_Ext(cam, "Depth camera", "USB, one device at the door")
System_Ext(idp, "IAM (later)", "Optional, not present today")
Rel(member, system, "uses", "HTTPS")
Rel(guest, system, "Check-in", "HTTPS")
Rel(mod, system, "manages", "HTTPS")
Rel(cam, system, "delivers RGB and depth", "USB")
Rel(system, idp, "authenticates (later)", "OIDC")
@enduml
```
