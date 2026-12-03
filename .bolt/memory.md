# Project memory

## Product intent & audience

- "Classroom Copier" — a web app that batch-copies Google Classroom classwork (assignments, questions, quizzes, materials, topics) from one of a teacher's courses into another, with all copied items arriving as drafts in the destination.
- Single-purpose tool for teachers; end users are teachers accessing their own Classroom data.

## Brand personality & voice

- Professional, precise, compliance-aware tone in external communications (e.g., Google OAuth verification replies).

## Visual design & UX direction

- App header displays the signed-in account.
- Core flow: sign-in via Google OAuth → source/destination course picker → pre-flight scan that checks attached Drive files (exists, trashed, copy-permission) and warns the teacher before running → completed transfer with drafts visible in destination course.

## Decisions, constraints & rationale

- Hosting/deployment: Render, source on GitHub.
- OAuth scopes (exact list used in verification): `openid`, `userinfo.email`, `userinfo.profile`, `classroom.courses`, `classroom.topics`, `classroom.coursework.students`, `classroom.courseworkmaterials`, `drive.metadata.readonly`, `drive.file`. No other scopes requested.
- Google's verification reviewer requires per-scope justifications, capped at 1000 characters each, structured as: why needed (concrete features) → how used (specific API fields) → why narrower scopes are insufficient (name alternatives and why each fails).
- Justifications drafted for `classroom.courses` (listing courses + creating draft coursework via courses.courseWork endpoints; `classroom.courses.readonly` can't create) and `drive.metadata.readonly` (pre-flight attachment health checks via capabilities.canCopy; attached files aren't app-created so `drive.file` can't see them; read-only, metadata-only) — both ~850–900 chars with headroom.
- Least-privilege posture: app never reads/writes grades or submissions; `drive.file` only copies a single permission-restricted file on explicit teacher request.
- Security: HTTPS in transit, AES-256-GCM encryption of OAuth tokens at rest, ownership checks on every operation.
- Privacy policy must name every scope, its feature, data use, third parties (hosting only), retention/deletion, and a Limited Use compliance statement.
- Verification in progress for project "classroom-copier-production" (Project No. 593007288456) after reviewer flagged scope mismatch and disclosure gaps.
- User decided NOT to provide test credentials to Google; reply email drafted with that item omitted.
- Deployment URL and demo video are prerequisites before sending the verification reply.

## Open questions & assumptions

- Privacy policy URL assumed to be `https://<app>.onrender.com/privacy-policy.html` (unconfirmed).
- Demo video not yet confirmed live; expected to show sign-in, expanded consent screen scopes, course selection, pre-flight scan, and completed transfer.
- Unresolved: how user will respond if Google insists on test credentials despite refusal.