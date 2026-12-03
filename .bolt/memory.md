# Project memory

## Product intent & audience

- "Classroom Copier" — a web app that batch-copies Google Classroom classwork (assignments, questions, quizzes, materials, topics) from one of a teacher's courses into another, with all copied items arriving as drafts in the destination.
- Single-purpose tool for teachers; end users are teachers accessing their own Classroom data.

## Brand personality & voice

- Professional, precise, compliance-aware tone in external communications (e.g., Google OAuth verification replies).

## Visual design & UX direction

- App header displays the signed-in account.
- Core flow: sign-in via Google OAuth → source/destination course picker → pre-flight scan that checks attached Drive files (exists, trashed, copy-permission) and warns the teacher about problems before running → completed transfer with drafts visible in destination course.

## Decisions, constraints & rationale

- Hosting/deployment: Render, source on GitHub.
- OAuth scopes (exact list used in verification): `openid`, `userinfo.email`, `userinfo.profile`, `classroom.courses`, `classroom.topics`, `classroom.coursework.students`, `classroom.courseworkmaterials`, `drive.metadata.readonly`, `drive.file`. App requests nothing else (no Gmail, Calendar, Contacts, Photos, etc.).
- Least-privilege justifications documented per scope (e.g., app never reads/writes grades or submissions; `drive.file` used only to copy a single permission-restricted file on explicit teacher request; `drive.metadata.readonly` powers pre-flight attachment checks).
- Security posture: HTTPS in transit, AES-256-GCM encryption of OAuth access tokens at rest, ownership checks on every operation.
- Privacy policy must name every scope, its feature, data use, third parties (hosting provider only), retention/deletion, and a Limited Use compliance statement (no ads, no sale, no AI/ML training use).
- User is currently undergoing Google OAuth verification (project "classroom-copier-production", Project No. 593007288456) after a reviewer checklist flagged scope mismatch and disclosure gaps.
- User decided NOT to provide test credentials to Google, even though reviewers may push back; reply email drafted with that item omitted.
- Deployment URL and demo video are prerequisites before sending the verification reply — missing claimed links are themselves rejection risks.
- Draft creation of coursework/subjects is the only Classroom write operation; everything lands in destination as drafts.

## Open questions & assumptions

- Assumed privacy policy URL follows the pattern `https://<app>.onrender.com/privacy-policy.html` (placeholder not yet confirmed).
- Demo video not yet confirmed as live; expected to show sign-in, expanded consent screen scopes, course selection, pre-flight scan, and completed transfer.
- Risk flagged: Google may still demand test credentials despite refusal — unresolved how user will respond if pressed.