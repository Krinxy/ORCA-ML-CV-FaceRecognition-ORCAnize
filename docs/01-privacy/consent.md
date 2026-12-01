# Consent and application: attendance tracking by face recognition

DRAFT. Not legally reviewed. Have a qualified body review it before use (data protection officer, university or lawyer).

Controller: ORCA - Open Robotic Club Ansbach, [address], contact: [e-mail]

## What this is about

ORCA records attendance at meetings. A camera at the entrance recognizes members who have consented and marks them as present. This produces a summary of how often each person attended, and a ranking for members with access to the site.

## Which data

1. Pseudonym (no real name), study program code, language(s), role (member, guest, external). Only admins and moderators can link a pseudonym to a person.
2. Face feature vector: a series of numbers computed from 3 captures (front, left, right). No photo can be reconstructed from it. This is biometric data (Art. 9 GDPR).
3. Times of check-in and check-out.

## What does not happen

- No images are stored. Captures are processed in memory only and discarded immediately.
- Your data is not used for training. Retraining with member data only happens with a separate, additional consent.
- People who have not consented are not recorded. Their face is discarded immediately.
- No disclosure to third parties. The university receives at most aggregated numbers without names.

## Ranking

Other members see a pseudonym (hash) instead of your name. Note: in a small group, pseudonyms can still be guessed if you know who attended a meeting. You can therefore decline inclusion in the ranking separately.

## Voluntariness and alternative

Participation is voluntary. Without consent you suffer no disadvantages. Instead, you sign in at the meeting itself via the website with the day code.

## Retention, withdrawal, deletion

- Feature vector: until withdrawal, at the latest 12 months after the last participation.
- Withdrawal at any time without giving reasons, in the UI or at [contact]. Vector and check-in data are deleted immediately, at the latest within 7 days.
- You have the right to access, rectification, erasure and restriction. You can complain to the Bavarian State Office for Data Protection Supervision (BayLDA).

## Consent

I consent to ORCA processing my face feature vector and my check-in times for the purpose stated above.

- [ ] Face recognition for check-in (Art. 6(1)(a), Art. 9(2)(a) GDPR)
- [ ] Inclusion of my pseudonym in the ranking for members

Name: ________________  Date: ________________  Signature or confirmation on the website: ________________

Participation only from age 18.
