# Enrollment (QR flow)

`dotnet run -- enroll <pseudonym> webcam` is only a developer shortcut to test the model on a PC. The real flow. The UI calls the pseudonym "your nickname", this page keeps "pseudonym" as the technical term.

1. The camera sees a face below the threshold. `ml` keeps its vector in memory as a pending enrollment (`enrollment.pending_ttl_minutes`, default 15) and publishes an `unknown_face` event with a one-time token.
2. The check-in screen at the door shows "new here?" and a QR code with `https://<host>/join/<token>`.
3. The registration page exists only for that person and only for `enrollment.token_ttl_minutes` (default 15), after that the link is dead and the vector is gone. The phone opens the prefilled form: pseudonym (chosen by the person, no real name), course group, language, the two consents (recognition, ranking), and the day code from the moderator (`enrollment.require_meeting_code`). The day code and the other check-in rules are described under "Meeting rules" in `docs/reference.md`.
4. On submit the members service creates the member, the pending vector moves into the gallery, the token is burned. Without consent or after the time limit the vector is discarded.
5. `ask_second_view: true`: the check-in screen then asks to turn the head to the side, a second vector is added.
6. Admin or moderator can confirm or remove the new member on the first check-in.

## Handover of the event

1. `ml` publishes `unknown_face` (schema in `contracts/internal/v1/unknown_face.json`) on the bus topic `bus.topics.unknown_face`. It carries the token, never the vector or an image.
2. The members service subscribes, stores only the SHA-256 of the token with its expiry (a database leak gives no valid link) and tells the check-in screen (server-sent events or websocket) to show the QR code.
3. The phone opens the link. The page calls `GET /api/v1/members/join/<token>` and gets the prefill (`contracts/external/v1/join_prefill.json`): expiry, suggested language from the browser, meeting date, whether a day code is needed. Nothing personal is prefilled, because nothing personal is known yet.
4. `POST /api/v1/members/join/<token>` sends the form. The service checks the token and the rate limit, creates the member and hands the pending vector over to the gallery.

## Rate limit

`RegistrationGuard` (`app/services/members/src/helper`): per device at most `max_per_window` registrations inside `window_minutes` (default 5 per 60), then a cooldown of `block_minutes` (30), then it recovers by itself. A device is IP plus a random cookie id, both only kept as an HMAC with a secret pepper. A second, generous limit per IP catches cleared cookies. The club shares one WLAN IP, so the IP limit alone would block everyone. State lives behind `IRateLimitStore`: `InMemoryRateLimitStore` is the PoC variant (lost on restart), the PostgreSQL variant keeps it across restarts with the tables in `config/deploy/postgres/init/001_registration.sql` (not written yet). Mosquitto only carries events and keeps nothing on purpose, durable state belongs in the database. Browser fingerprinting is not used, it is hard to justify under GDPR. nginx keeps its own request rate limit in front (`config/routing.yaml`).

## Risks

- The token links the form to whoever stood at the door. Someone who scans the QR code of another person could register the wrong face under their pseudonym. Countermeasures: day code, one-time short-lived token, rate limit, moderator confirmation, and the "is this you?" step of the calibration phase (`dashboard.md`).
- Before consent nothing is stored, only held in memory for a few minutes. The privacy notice must say so.
- If someone enrolls twice, the gallery needs a duplicate check (similarity of the new vector against existing ones above a limit means "already registered").
