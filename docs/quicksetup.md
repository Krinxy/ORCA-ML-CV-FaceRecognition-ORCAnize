# Quick setup

## Run the desktop app

1. Install the .NET 10 SDK and Node.js. On Windows, install the WebView2 Runtime if it is not already present. On Linux, install the GTK 3 and WebKitGTK runtime libraries required by Photino.
2. From the repository root, run `orca.cmd` on Windows or `bash orca.sh` on Linux. The launcher installs locked web dependencies if needed, builds the UI, publishes a self-contained executable for the current OS and architecture, and launches it. Linux x64 and ARM64 are selected automatically. No Docker or `.env` file is needed.
3. Open Check-in and allow camera access when prompted. The desktop app checks for its local ML interface only on that page, then starts the configured camera. Other pages do not probe or request the camera. The pinned YuNet/SFace models download on first launch and are stored under the ignored `data/models/` directory.
4. The preview uses the same camera stream as inference. JPEG frames are sent over the app's loopback API, processed in memory, and not saved. Recognition publishes local face events to the UI. At the configured 0.8 cosine-similarity cutoff, tapping a match checks the person in; a lower-scoring candidate asks whether it is them and offers profile creation if not.

The local executable currently wires only the camera-to-ML path. Membership, calendar, attendance, and dashboard data remain mock-backed.

## Configure the local interface

`config/config.yaml` controls live/mock mode, the loopback host and port, frame/event API paths, maximum JPEG size, camera ID, inference FPS, and desktop log verbosity. The desktop API rejects non-loopback hosts and oversized frames. Its event stream is in-process; MQTT is not used by this desktop build and can be added later behind the stream interface.

The models are downloaded from the URLs in `config/config.yaml` and checked against the configured SHA-256 and size. They are never stored in Git. To change a model, update its file, URL, checksum, and preprocessing settings; enrolled people must enroll again.

## Run inference tools directly

From `ml\inference`, use `dotnet run -- enroll <pseudonym> webcam` to enroll from one front-facing camera frame, or `dotnet run -- camera-loop webcam` for continuous recognition. The local gallery stores embeddings, not captured images. On Windows, configure the camera device in `config/config.yaml`.

The offline ingest/split/preprocess/evaluate runner remains optional and separate from live inference:

```powershell
dotnet run --project ml\pipeline\Orca.Pipeline.csproj -- run --input <image-root>
```

Each pseudonymous identity folder needs an `identity.json` granting `consent_for_offline_evaluation`. Custom augmentation and network training are not implemented.

## Development checks

- Web UI: `cd ui\web`, then `npm ci`, `npm test -- --run`, and `npm run build`.
- .NET: `dotnet build` and `dotnet test` from the repository root.
- Git hooks and headers: `sh tools/bootstrap.sh` (Windows: Git Bash). This is optional for running the desktop app.

The threshold in `config/params.yaml` is intentionally `null` until evaluation defines it. The app may show similarity, but must not auto-confirm an identity.
