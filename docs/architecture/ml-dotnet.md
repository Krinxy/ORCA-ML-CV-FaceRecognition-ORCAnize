# ML in .NET

Goal: recognize a person after registration (2 images plus depth) when they walk through the door. Load ready-made models or build custom networks, both through the same registry (`ml.approaches` in `config/config.yaml`). Pipeline stages: `ml-pipeline.md`.

## Libraries (compiled, no home-made math)

| Purpose | Library | Status |
| --- | --- | --- |
| Inference of ready-made or exported models (YOLO, SCRFD, MobileFaceNet) | ONNX Runtime (`Microsoft.ML.OnnxRuntime`) | safe, ARM64 available |
| Custom networks with layers like `Conv2d`, `Conv3d`, `BatchNorm`, optimizers | TorchSharp (libtorch bindings, PyTorch-like API) | good on x64 PC; check ARM64 and ONNX export before use |
| Image preprocessing | OpenCvSharp | check ARM64 runtime |
| Classic ML, ONNX scoring, clustering | ML.NET | supplementary, no deep training |
| Depth camera | vendor SDK (e.g. librealsense with .NET wrapper) | depends on the camera, open |

## Approaches as registry classes

1. `rgb`: imported embedding model on the color image. Starting point, fastest path.
2. `rgbd`: custom network with color plus depth as 4th channel. Own training.
3. `depth_geometry`: features from depth only (face shape, distances), also for liveness.
4. `fusion`: combines embeddings of several approaches, weighting in `params.yaml`.

All return a vector. The decision "who is this" is made exclusively by the `Gallery` using cosine similarity and the threshold from `params.yaml`. The winner is the approach with the best values in `evaluate`.

## One-shot and gallery

- Enrollment: 2 images (front, side) become vectors in memory, the images are discarded.
- Every scan may add the vector of the recognized member to that member's prototypes (max. 5, `recognition.gallery`). Only with high confidence and confirmation by admin or moderator, never for guests.
- Risk: a wrong match permanently skews the prototypes. Hence confirmation, an upper limit and deletion via the right to be forgotten.
- Vectors are biometric too. The consent must cover updating them (form still to be extended).

## Gaussian splatting

Not recommended for the Pi and hardly useful: splatting from 2 images is research, needs a GPU and gives no better recognition than a depth map plus embedding. If you still want it: as an offline experiment on the PC, as its own approach in the registry, not on the Pi.

## Risks, clarify before building

1. TorchSharp on ARM64 and export to ONNX are unresolved. Without export, inference would also need libtorch (large for the Pi).
2. If there is no .NET driver for the camera, a small bridge is needed (process or native library).
3. Two images may not be enough for stable recognition. `evaluate` measures that.

## PoC spike (small, before anything else)

1. ONNX Runtime in .NET loads an imported embedding model and returns a vector.
2. On the PC: register two images, compare a third image, output the cosine.
3. TorchSharp: train a small `Conv2d` network and check whether an ONNX export or an ARM64 run works.
Success: steps 1 and 2 run. Step 3 decides whether custom networks in .NET are realistic or a training detour is needed.
