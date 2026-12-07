# Project memory

## Product intent & audience

- Village Management System: web app for digital village governance.
- Two user roles with separate dashboards: citizens and service workers (role-based access; citizens can't access worker pages and vice versa).
- Core citizen features: profile view/edit, complaint submission (with optional photo attachment), complaint tracking with worker remarks, village services, government schemes, announcements, emergency contacts.
- Core worker features: stats cards + complaint status chart, CRUD + search for citizens, households, complaints (assign worker, update status, add remarks), services, schemes, announcements (appear instantly for citizens), editable emergency contacts.
- Auth: citizen login via mobile number + password; worker login via Worker ID + password. Includes register/forgot-password flows.
- Sample seed credentials used for demo/testing: citizens 9876500001/ravi123 (…0002 lakshmi123, …0003 suresh123, …0004 padma123, …0005 krishna123); worker W001/worker123.

## Brand personality & voice

- Civic, trustworthy, community-oriented tone appropriate for a government/village service tool.
- Clear, functional, help-oriented copy (e.g., sample credentials shown on login page).

## Visual design & UX direction

- Login page uses two tabs (Citizen / Service Worker).
- Dashboards use summary/stat cards at top, with collapsible sidebar navigation on mobile — responsive design expected throughout.
- Complaint status chart on worker dashboard.
- Session/logout flows return users to the login screen.
- Tech: Vite + React, Tailwind CSS, lucide-react icons, `@/` path alias (per `.bolt/prompt`).

## Decisions, constraints & rationale

- Data persists in browser storage (localStorage), chosen so records survive refresh without a backend.
- Announcements update citizen dashboards instantly via shared persisted state.
- App entry (`App.tsx`) must be wired to login → dashboard flow; blank preview occurred because it wasn't connected — keep entry wiring intact.
- Build must pass type checking; a household form type error was previously fixed — maintain type safety.
- No extra UI/icon packages beyond lucide-react unless requested (per `.bolt/prompt`).

## Open questions & assumptions

- No real backend assumed; localStorage persistence is a stopgap — backend/API needs unconfirmed.
- Auth security (passwords in browser storage) is demo-grade; production hardening unresolved.
- Exact data model for households/complaints (fields, statuses) inferred from features; may need user confirmation.
- Photo attachment handling (size limits, storage) unspecified.