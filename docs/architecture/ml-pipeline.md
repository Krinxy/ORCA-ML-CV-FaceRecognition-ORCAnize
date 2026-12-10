# Live face-recognition pipeline

The current path is camera-first: it uses pretrained YuNet and SFace models, enrolls people from live camera captures, and compares embeddings. It does not need an image folder or train a network. Runtime settings live in `config/config.yaml` and `config/params.yaml`.

```text
camera frame (BGR, in memory)
  -> YuNet face detection and landmark alignment
  -> SFace preprocessing (aligned 112x112 RGB input)
  -> SFace 128-dimensional embedding
  -> cosine comparison with enrolled embeddings
  -> match / unknown / candidate score
```

Enrollment discards each captured frame after extracting its embedding. The gallery stores embeddings only. The current configuration enrolls one front-facing capture per person; increase `ml.enroll.min_images` and configure `ml.enroll.views` only if testing shows that extra captures help. Re-enrollment is required if the embedding model changes.

## Run on Windows

From the repository root:

```powershell
cd ml\inference
dotnet run -- fetch-models
dotnet run -- enroll <pseudonym> webcam
dotnet run -- camera-loop webcam
```

`fetch-models` downloads the pinned ONNX models from Hugging Face into the ignored `data/models/` directory and checks their configured SHA-256 values. `enroll` captures from the camera and reports the frame size, aligned face size, embedding dimension, and that the image was discarded. `camera-loop` prints the same processing stages and the gallery decision for each frame. `recognize webcam` is available for a single capture.

The webcam should be configured as device `0` on Windows. The Pi camera uses its configured Linux device. The gallery is stored at the configured `ml.gallery_file` path (currently `data/gallery.json`); do not commit it because embeddings are sensitive biometric data.

## Decision threshold

`recognition.threshold` is initially set to `0.8` cosine similarity as requested for the live check-in flow. Matches at or above it can be checked in directly when tapped; below it, the closest enrolled person is shown as a candidate and the user can confirm or create a profile. This is an initial cutoff, not a measured accuracy guarantee: evaluate it against consented enrollment and probe captures under realistic camera conditions before relying on it in production. Thirty enrolled people is a small gallery computationally; it does not by itself guarantee recognition accuracy or a safe threshold.

## Image handling and future stages

Keep the camera frame in color for YuNet and SFace; do not grayscale, edge-filter, or JPEG-compress the in-memory frame for this path. The current stages process one frame at a time, keeping memory use bounded without saving image files.

`ml/pipeline` is a separate, optional offline workflow for consented image datasets. It can ingest and hash images, make identity-disjoint splits, preprocess them, and evaluate pretrained embeddings. It is not called by live enrollment or recognition. `04-augment` and `05-train` remain placeholders: custom network training is not implemented, and the live setup continues to use pretrained models and embeddings.

Run the optional workflow from the repository root only when you have an authorized dataset:

```powershell
dotnet run --project ml\pipeline\Orca.Pipeline.csproj -- fetch-models
dotnet run --project ml\pipeline\Orca.Pipeline.csproj -- run --input <image-root>
```

The input has one pseudonymous identity folder per person with an `identity.json` that explicitly sets `consent_for_offline_evaluation` to `true`. Reports go to ignored `output/ml-pipeline/`; no source images, aligned crops, or embeddings are copied there. The `train` split supplies gallery prototypes for diagnostic evaluation, not network training.

TODO: add an opt-in visual trace for the stages inside the loaded model (for example, ONNX intermediate outputs where available). Current runtime output shows capture dimensions, aligned input dimensions, embedding size, and gallery classification, without writing frames or embeddings to reports.

Infrared/depth support should be added as a separately evaluated model approach when that hardware exists. Do not mix those modalities into the RGB SFace input.
