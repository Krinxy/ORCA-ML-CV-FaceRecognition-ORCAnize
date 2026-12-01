# ML pipeline

Python only in `ml/`. Each stage has its own folder and reads its values from `config/params.yaml`. Models are exchangeable through the registry in `config/config.yaml` (`ml.detector`, `ml.embedder`): `source: imported` or `custom`.

```
ml/pipeline/01-ingest/     read data, check license and consent
ml/pipeline/02-split/      train / val / test, separated by person
ml/pipeline/03-preprocess/ detect face, align, resize to 112x112, normalize
ml/pipeline/04-augment/    rotation, lighting, blur, occlusion, negative examples
ml/pipeline/05-train/      retraining (head: arcface or softmax)
ml/pipeline/06-extract/    compute feature vectors
ml/pipeline/07-evaluate/   FAR, FRR, EER, rank-1, rejection of unknowns
ml/inference/            runtime in the container: camera, detection, event to the bus
```

## Order

ingest, split, preprocess, augment (train only), train, extract, evaluate. The threshold in `params.yaml` is only set after `evaluate` on the test split.

## Rules

1. **Split by person:** the same person is never in both train and test. Otherwise the metrics are too good and worthless for "new person".
2. **Augmentation on train only.** Val and test stay unchanged.
3. **Test unknowns:** the test contains people the model has never seen, otherwise rejection cannot be measured.
4. **Two images per member:** that is the hypothesis. Metric: rank-1 and FAR with 2 enrollment images against 5 images.
5. **Fixed seeds**, reproducible results, metrics per run in `output/` (not in the repo).
6. **Model files** only as `.onnx` or `safetensors`, never `pickle`, and not in the repo.

## What runs where

| Part | Location | Language | In the Pi image |
| --- | --- | --- | --- |
| `ml/pipeline` (ingest to evaluate) | PC, separate | C# (TorchSharp) or Python per ADR | no |
| `ml/inference` (camera, detection, gallery) | Pi, container | C# (ONNX Runtime) | yes |

The pipeline is its own console project with its own manifest file. Its result is a model file (`.onnx`) plus metrics. Only this file goes to the Pi.

## CI/CD split

1. **Runtime job:** builds the image (`ml/inference/Dockerfile`). Lint, tests and the smoke test `selftest` run inside the image build, coverage 80 %. Nothing is built outside the image and then copied in. Multi-arch (amd64, arm64) via `docker buildx`.
2. **Pipeline job:** builds `ml/pipeline` and tests only with tiny synthetic fixtures. No training, no real data.
3. **Data guard:** fails on images, datasets or models in a commit (`*.onnx`, `*.pt`, `*.safetensors`, `ml/data/`) and on files over 5 MB.
4. **Model publication:** manual job. Uploads the model and `sha256` to the model store (location still open, e.g. release asset or file server).
5. **Deploy:** image tag plus model reference come from `config/config.yaml`. The Pi downloads the model, checks `sha256` and size, and does not start on a mismatch. Rollback = previous image tag and previous model hash.

## Model size

Yes, this becomes a requirement: `ml.models.max_mb` (placeholder 50, set after the Pi measurement). It applies per file and also limits load time and RAM.

## Model reference instead of file

Best case: the config only states where the model lives (`store_url_env`, `file`, `sha256`). A script downloads it once the model exists. I will write that script then.

## Privacy and training data

Training uses public datasets with a verified license. Member data may only enter training with an additional, separate consent and must then be briefly stored as an image. This contradicts "no images". The default stays `training.enabled: false`.

## Open

Which dataset, which base model (SCRFD, MobileFaceNet are suggestions), measurement on the real Pi.
