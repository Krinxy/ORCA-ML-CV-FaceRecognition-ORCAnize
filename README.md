<div align="center">

<img src="docs/assets/diagrams/banner.svg" alt="ORCA, Open Robotics Club Ansbach: your weekly round, organized" width="100%">

**Run your club's weekly round: dates, sign-up, and check-in at the door by camera.**

[![License](https://img.shields.io/badge/license-PolyForm%20Noncommercial-1195A4?style=flat-square&labelColor=0B1A2E)](LICENSE)
[![CI](https://github.com/Krinxy/ORCA-ML-CV-FaceRecognition-ORCAnize/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/Krinxy/ORCA-ML-CV-FaceRecognition-ORCAnize/actions/workflows/ci.yml)
![arm64 ready](https://img.shields.io/badge/arm64-ready-1195A4?style=flat-square&labelColor=0B1A2E)
![Docker](https://img.shields.io/badge/docker-compose-1195A4?style=flat-square&labelColor=0B1A2E&logo=docker&logoColor=F5F6F3)
![.NET 10](https://img.shields.io/badge/.NET-10-1195A4?style=flat-square&labelColor=0B1A2E&logo=dotnet&logoColor=F5F6F3)

<p>
<a href="#one-round-start-to-finish"><b>Overview</b></a> &nbsp;|&nbsp;
<a href="#screens"><b>Screens</b></a> &nbsp;|&nbsp;
<a href="#how-recognition-works"><b>Under the hood</b></a> &nbsp;|&nbsp;
<a href="#try-it"><b>Try it</b></a> &nbsp;|&nbsp;
<a href="#docs"><b>Docs</b></a>
</p>

<br>

<img src="docs/assets/screenshots/checkin.png" alt="Check-in page: the camera view fills the screen, a face box carries your nickname" width="100%">

<sub>**Check-in at the door.** The camera finds a face and shows your nickname. One tap confirms. The screen shows only an anonymous count of who is in, no list.</sub>

</div>

## One round, start to finish

ORCA (Open Robotics Club Ansbach) is a robotics club in Ansbach. Its members meet every week, and ORCAnize organizes that round: the dates and the check-in.

- **Plan it.** The calendar matches course timetables to free slots, and members sign up.
- **Walk in.** The camera at the door recognises you, the screen asks "Is this you?", and one tap checks you in.
- **Join on the spot.** An unknown face is dropped at once. The screen shows a QR code, and the newcomer picks a nickname, gives consent and enters the meeting code word that only people at the meeting know.
- **See who came.** Attendance counts per calendar week, a ranking by nickname on the Dates page, and a dashboard that shows how often the recognition was right.
- **Stay in control.** Members appear by nickname only. Only admin and moderator can resolve one. Deleting your data is part of the design, in the UI and over the API.
- **Run it on a PC.** The root launcher builds and opens the complete local desktop app; camera frames go to the in-process ML service over loopback. A separate Compose deployment is planned for the Raspberry Pi.

<details>
<summary><b>Privacy: before the camera records anything</b></summary>

- **Does it keep my picture?** No. Frames are analysed in memory. Only your nickname and a face vector (embedding) are stored.
- **What about people who did not sign up?** An unknown face is dropped at once.
- **Who agreed to this?** Only members who gave consent. You can withdraw and have your data deleted in the UI or over the API.
- **Who sees my name?** Nobody. The system knows your nickname. Only admins and moderators can resolve it.

</details>

## Screens

The web app has four tabs: Home, Check-in, Dates (with the ranking) and Dashboard.

<table>
<tr>
<td width="33%"><img src="docs/assets/screenshots/checkin-unknown.png" alt="Check-in page with an unknown face" width="100%"><br><b>Unknown face</b><br>Dropped at once, QR code offered.</td>
<td width="33%"><img src="docs/assets/screenshots/checkin-add.png" alt="QR code for registering a new member" width="100%"><br><b>Join by QR</b><br>Your nickname, consent, code word.</td>
<td width="33%"><img src="docs/assets/screenshots/dates.png" alt="Calendar with meeting slots" width="100%"><br><b>Dates and ranking</b><br>Sign up, see who comes most.</td>
</tr>
<tr>
<td width="33%"><img src="docs/assets/screenshots/network.png" alt="Network view of the recognition pipeline" width="100%"><br><b>Network view</b><br>How the recognition is built.</td>
<td width="33%"><img src="docs/assets/screenshots/dashboard.png" alt="Dashboard with recognition metrics" width="100%"><br><b>Quality dashboard</b><br>How often the match was right.</td>
<td width="33%"><img src="docs/assets/screenshots/pi-checkin.png" alt="Check-in view for the 800 by 480 Pi screen" width="100%"><br><b>Pi screen</b><br>The same check-in at 800 x 480.</td>
</tr>
</table>

## How recognition works

The camera frame goes through the YuNet face detector. The face is cropped, aligned to 112 x 112 and turned into a 128-number embedding by the SFace network. The embedding is compared by cosine similarity with the stored vectors (up to 5 per member). A match above the threshold asks "Is this you?", anything else is dropped and the screen offers registration. The threshold is still open until the evaluation has run.

<img src="docs/assets/diagrams/recognition-pipeline.svg" alt="Recognition pipeline: frame, YuNet, crop and align, SFace backbone, 128-d embedding, cosine similarity against the gallery, threshold, known or unknown" width="100%">

## Metrics

The Dashboard tab counts how often a confirmed match was right (precision) and how often people answer No (rejected rate). It also shows how similar confirmed and rejected matches are, which decides the still-open threshold, and the check-ins per calendar week (KW). The charts below use invented mock data.

<img src="docs/assets/screenshots/dashboard.png" alt="Dashboard tab with demo data: precision per calendar week, similarity of matches with the open threshold, confirmed and rejected, check-ins per calendar week" width="100%">

The sweep command measures from which face size and JPEG quality a person is no longer recognized. These curves are mock data too.

<img src="docs/assets/diagrams/resolution-sweep.svg" alt="Mock chart: recognition rate by face edge in px, one curve per JPEG quality" width="100%">

## Try it

1. `git clone https://github.com/Krinxy/ORCA-ML-CV-FaceRecognition-ORCAnize && cd ORCA-ML-CV-FaceRecognition-ORCAnize`
2. Install the .NET 10 SDK and Node.js. On Windows, install the WebView2 Runtime if it is not already present.
3. Run `orca.cmd` from the repository root on Windows or `bash orca.sh` on Linux. It builds the web UI, publishes a self-contained executable for Windows or Linux x64/ARM64, and launches it. Docker is not used.
4. Open Check-in and allow camera access when prompted. The desktop app starts in live mode there; no camera is probed or requested on other pages. It downloads the pinned YuNet/SFace models on first launch if needed. Camera frames are processed locally in memory and are not written to disk.

The calendar, membership, and check-in domain screens still use mock data; only the live camera-to-ML path is connected. Setup details: [`docs/quicksetup.md`](docs/quicksetup.md).

## How it is built

Caddy is the only published port. The gateway serves `/api` with the modules members, checkin, calendar and ranking. The ML container reads the camera and publishes face events on an MQTT bus. Also drawn: [C1 context](docs/assets/diagrams/c1-context.svg), [C3 gateway](docs/assets/diagrams/c3-component.svg) and [C3 ML](docs/assets/diagrams/c3-component-ml.svg).

<div align="center">
<img src="docs/assets/diagrams/architecture.svg" alt="Architecture: clients, Caddy, UI, gateway with modules, PostgreSQL, MQTT bus, ML, depth camera and updater" width="100%">
</div>

Built with C# on .NET 10, ONNX Runtime (YuNet face detector, SFace embeddings), and Photino.NET for the local desktop app. PostgreSQL, Mosquitto, Caddy, and Docker Compose are reserved for a future separate deployment.

## Status

CI runs on every push to main: secrets scan, Ruff, .NET format and tests, and image checks for deployment artifacts. The local desktop app connects the live camera preview to the in-process recognition service; other domain screens still use mock data. The depth camera is not here yet, and the separate Compose deployment has not run on a Pi. Login and IAM come later. Frontend polish is tracked in [issue #1](https://github.com/Krinxy/ORCA-ML-CV-FaceRecognition-ORCAnize/issues/1).

## Docs

- [Quick setup](docs/quicksetup.md): Linux, Raspberry Pi OS, Windows
- [Reference](docs/reference.md): config, API, updates, repository layout
- [Architecture](docs/architecture/c2-container.md): C1 to C3 diagrams
- [All docs](docs/index.md)

---

<sub>Made by ORCA, the Open Robotics Club Ansbach. Questions or ideas: <a href="https://github.com/Krinxy/ORCA-ML-CV-FaceRecognition-ORCAnize/issues">open an issue</a>.</sub>

<p align="right"><img src="docs/assets/brand/orca-wordmark-50.png" alt="ORCA" width="120"></p>
