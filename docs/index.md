# Docs

1. `01-privacy/consent.md` application and consent (priority 01)
2. `01-privacy/toms.md` technical and organizational measures
3. `architecture/structure.md` structure and decisions, `architecture/naming.md` naming, `architecture/dashboard.md` dashboard and confirmation phase, `architecture/enrollment.md` registration via QR
4. `architecture/ml-pipeline.md` and `architecture/ml-dotnet.md` ML stages and .NET plan
5. `architecture/c1-context.md`, `c2-container.md`, `c3-component.md` PlantUML
6. `quicksetup.md` getting started
7. `hardware.md` test hardware (Pi 4, 2 GB, RealSense D430, touch display)
8. `reference.md` platforms, config files, API, contracts, updates, diagrams, repository layout

The web app lives in `ui/web` (Vite + React) with the tabs Home, Check-in, Dates and Dashboard (Dates also shows the ranking). The docs say "pseudonym" as the technical term, the UI says "your nickname". ORCAnize organizes the weekly round: dates and check-in.

Still missing: design guide, colors, logo, guidelines, ADRs, privacy notice (Art. 13) as its own page.
