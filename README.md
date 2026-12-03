# Wellspot

Check symptoms with Sola, then book a clinic near you. Wellspot is a calm, indigo interface for patients in Lagos and a working clinic view for practices.

## Run it

```
npm install
npm run dev
```

Then open the printed local URL. `npm run build` type checks and builds for production.

## What is inside

- Landing page, one sign up screen and an optional data consent sheet
- Sola symptom check: five questions, chips and a severity slider, typed replies
- Care levels: Emergency, Urgent, Soon, Self care, each with icon, tint and label
- Emergency guide with a Call 112 action
- Find care: search, specialty filters, price and distance sort, clinic cards
- Booking: date strip, slot grid, full calendar sheet, doctor and reason pickers
- My appointments: reschedule, cancel, reminders, past history
- Reminders and notifications
- Clinic view: dashboard with today's schedule and requests, weekly schedule, clinic profile

Patient side uses a top bar on desktop and a floating pill nav on mobile. Clinic side uses a sidebar on desktop and the pill nav on mobile. Switch sides from the account menu.

## Notes

- All data lives in this browser. Nothing is sent to a server. Sola guides you to care. It does not diagnose.
- 3D object renders live in `public/objects` as transparent WebP. `scripts/key_white.py` keys the white studio backdrop out of new renders if you regenerate them.
