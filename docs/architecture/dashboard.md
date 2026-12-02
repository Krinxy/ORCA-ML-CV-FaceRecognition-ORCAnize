# Dashboard and confirmation phase

Goal: see how well the model recognizes people, and use the answers to choose the threshold.

## Flow

1. `ml` recognizes a face and publishes a `face_event` (pseudonym, similarity, event id, no image).
2. The check-in screen at the door shows the nickname (the pseudonym) and asks "is this you?" (yes / no / not enrolled).
3. The answer is stored as a label for that event (`recognition_feedback`).
4. The dashboard computes from the labels: precision, rejected rate, similarity histogram of confirmed and rejected events, per-person hit rate, and a FAR/FRR curve over the threshold. The curve suggests a value for `recognition.threshold` in `config/params.yaml`.
5. When the curve is stable, switch `feedback.phase` from `calibration` to `live`: the question appears only below `ask_below_similarity`.

## Rules

- Only numbers and pseudonyms are stored, never images (`privacy.store_images: false`).
- The person confirms for themselves. A rejection counts as a wrong match, "not enrolled" counts as an impostor sample.
- Few labels give a wide error bar. The dashboard must show the number of labels next to every metric.
- Meetings are at most 2 per calendar week, so counts and trends are per calendar week (KW), not per day.
- Only embeddings are stored, never images, so there is no list of recent check-ins. The check-in screen shows only an anonymous count.
- Dashboard access: the Dashboard tab of the web app, for members with an account, ranking stays pseudonymized (`privacy.ranking`).

## Contracts (drafts)

`contracts/internal/v1/face_event.json` (ml to checkin) and `contracts/external/v1/recognition_feedback.json` (check-in screen to API).
