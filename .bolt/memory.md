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
- Codebase already requests exactly these nine scopes; the reviewer's "scope discrepancy" is treated as a Console/consent-screen display issue, not a code issue. Reply strategy: state no code changes are needed, fix consent-screen/Data Access display, point to new video.
- Google's reviewer wants justifications that bridge backend operations to the maximum extent of user-facing features, not just API-call descriptions. Justifications were rewritten accordingly:
  - `classroom.courses`: full visibility of the teacher's own course list in the picker + draft-only creation in the one explicitly selected destination via courses.courseWork/courseWorkMaterials endpoints; `classroom.courses.readonly` can't create; app never deletes/updates/archives courses or changes settings/enrollment.
  - `drive.metadata.readonly`: powers the pre-flight health report over 100% of attachments (trashed + capabilities.canCopy fields only, read-only metadata); `drive.file` can't see pre-existing attachments; teacher can optionally copy a restricted file via `drive.file`.
- Reviewer requires per-scope justifications capped at 1000 chars.
- Verification in progress for project "classroom-copier-production" (Project No. 593007288456).
- Second-round reviewer reply received: re-flagged both justifications as insufficient, cited scope discrepancy, and demanded a new comprehensive demo video and test credentials.
- New demo video requirements per reviewer: demonstrate full functionality of `drive.metadata.readonly` and `classroom.courses` at maximum user-facing extent; show "source account impact" (drafts visible in the real destination course in the Google Classroom UI after transfer); consent screen with all scopes expanded/readable ("Show all services" if obscured); scopes in app/manifest must string-match Cloud Console configuration. App stays "In Production"; new scopes triggered only in staging if live users exist.
- User decided NOT to provide test credentials to Google; this is the second consecutive email requesting them. Low-risk fallback identified if refused again: a disposable account containing only a scratch course, with no authentication blockers.

## Open questions & assumptions

- Privacy policy URL assumed to be `https://<app>.onrender.com/privacy-policy.html` (unconfirmed).
- Need to verify Cloud Console Data Access screen shows exactly the nine scopes and that the live consent flow displays all nine expanded before replying.
- User must decide on the disposable test-account fallback before sending the reply, given repeated reviewer requests for credentials.
- Unresolved: how user will respond if Google insists on test credentials despite refusal.