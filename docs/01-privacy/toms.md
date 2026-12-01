# Technical and organizational measures

DRAFT. Not legally reviewed.

| Risk | Measure | Defined in |
| --- | --- | --- |
| External access to the database | DB only on the internal network `core`, no published port | `config/network.yaml` |
| Raw data readable from source code | No credentials in the repo, only `*_env`; paths and hashes without plain text | `config/env.example`, `.gitignore` |
| Names in the ranking | Pseudonym via HMAC with a secret pepper | `privacy.ranking` |
| Images or training data | `store_images: false`, `train_on_member_data: false` | `config/config.yaml` |
| Unknown people | Discard in memory, no entry | `ml.classifier.unknown` |
| Missing consent | `consent_required: true`, entry only with consent | `privacy` |
| Stranger signs in | Day code from the moderator, attempt limit, confirmation by admin or moderator | `auth.meeting_code` |
| Photo in front of the camera | Depth check (liveness) | `ml.liveness` |
| Pi attackable from the network | only Caddy published, TLS, rate limit, containers without root, read-only, `cap_drop: ALL` | `config/routing.yaml`, `config/network.yaml` |
| Camera passthrough | device file only to `ml`, no `privileged` | `config/network.yaml` |
| Right to be forgotten | Deletion via UI and API, including backups after `backup.keep` days | `resilience.backup` |

Open items:
1. Database encryption at rest (Pi memory card) not yet decided.
2. Backup retention (14 days) must match the 7-day deletion deadline or be stated in the notice.
3. Name who is responsible for data protection in the club.
