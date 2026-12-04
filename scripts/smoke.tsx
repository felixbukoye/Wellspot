/* Render smoke test: proves key routes produce real markup without crashing. */
import * as React from 'react'
import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import type { Session } from '../src/data'

const KEMI: Session = { name: 'Felix Bukoye', email: 'felix.bukoye@example.com', phone: '0801 234 5678', side: 'patient' }
const CLINIC: Session = { name: 'Dr Tunde Bello', email: 'tunde.bello@lekki-family.ng', phone: '0802 345 6789', side: 'clinic' }

interface Spec {
  path: string
  expectRedirect?: boolean
  signedIn?: boolean
  asClinic?: boolean
  mustInclude?: string[]
  mustNotInclude?: string[]
}

const specs: Spec[] = [
  { path: '/', mustInclude: ['Not sure what', 'Check my symptoms'] },
  { path: '/signup', mustInclude: ['Create your account'] },
  { path: '/app', expectRedirect: true },
  { path: '/app/care', expectRedirect: true },
  { path: '/app/emergency', mustInclude: ['Get emergency help now', 'Call 112', 'Lekki General Hospital', 'Directions', 'Unlock your door', 'I’m safe, go home'] },
  { path: '/app/check', signedIn: true, mustInclude: ['Who is this check for?', 'Someone else', 'Start'] },
  { path: '/app/check/describe', signedIn: true, mustInclude: ['What are you feeling?', 'Headache and fever for 2 days', 'How long has this been going on?'] },
  { path: '/app/check/result', signedIn: true, mustNotInclude: ['Get checked today', 'You can manage this at home'] },
  { path: '/app/how-sola-works', signedIn: true, mustInclude: ['How Sola works', 'What Sola does', 'does not diagnose', 'Call 112', 'Wrong result', 'Confusing', 'Something else', 'Send'] },
  { path: '/app/profile', signedIn: true, mustInclude: ['Profile and settings', 'Personal', 'Health profile', 'Privacy and AI', 'Notifications'] },
  { path: '/app/profile/health', signedIn: true, mustInclude: ['Conditions', 'Allergies', 'Medicines', 'Location'] },
  { path: '/app/profile/privacy', signedIn: true, mustInclude: ['Share summaries with clinics by default', 'You can still review each one', 'Save my symptom history', 'Turn off to stop saving new checks', 'Symptom history', 'How Sola works and safety', 'Delete my data'] },
  { path: '/app/profile/notifications', signedIn: true, mustInclude: ['Appointment reminders', 'Re-check reminders', 'SMS', 'Email', 'WhatsApp'] },
  { path: '/app', signedIn: true, mustInclude: ['Felix', 'Lekki Family Clinic', 'Dr Amaka Eze', '4:30 pm', 'Recent checks', 'Fever and headache for 2 days', 'Urgent'] },
  { path: '/app?state=new', signedIn: true, mustInclude: ['No checks yet'], mustNotInclude: ['Dr Amaka Eze', 'See all'] },
  { path: '/app/history', signedIn: true, mustInclude: ['History', 'Sore throat and runny nose for 3 days', 'Urgent', 'Chest pain and shortness of breath', 'Emergency guidance viewed', 'Self-care plan', 'Booked', 'Delete check'] },
  { path: '/app/appointments', signedIn: true, mustInclude: ['Appointments', 'Upcoming', 'Completed', 'Cancelled', 'Lekki Family Clinic', 'Dr Amaka Eze', '4:30 pm', 'Reschedule', 'Cancel'] },
  { path: '/app/appointments/kemi-430', signedIn: true, mustInclude: ['Appointment details', 'Lekki Family Clinic', 'Dr Amaka Eze', 'Today', '4:30 pm', '14 Admiralty Way', '₦15,000', 'Pay at clinic', 'Shared summary', 'Urgent', 'Shared with clinic', 'Directions', 'Contact clinic', 'Cancel appointment'] },
  { path: '/app/care?specialty=ent', signedIn: true, mustInclude: ['Find care', 'Specialty', 'Area', 'Available today', 'Price', 'HMO'] },
  { path: '/app/care/lekki-family', signedIn: true, mustInclude: ['Lekki Family Clinic', 'About', 'Services and prices', 'Opening hours', 'Book now', '₦15,000'] },
  { path: '/app/care/lekki-family/book', signedIn: true, mustInclude: ['Book appointment', 'Dr Amaka Eze', 'In person visit', 'Continue'] },
  { path: '/app/booked/kemi-430', signedIn: true, mustInclude: ['You’re booked', 'Lekki Family Clinic', 'Dr Amaka Eze', '₦15,000', 'Pay at clinic', 'What to bring', 'Remind me 1 hour before', 'View appointment'] },
  { path: '/clinic', asClinic: true, mustInclude: ['Today', 'Urgent flagged', 'No-shows this week', 'Sade Johnson', 'Kemi Balogun', 'Completed', 'Checked in', 'Urgent', 'Summary', 'Triage summary shared', 'Lekki Family Clinic'] },
  { path: '/clinic/visit/v6', asClinic: true, mustInclude: ['Kemi Balogun', '31 years', 'Triage summary', 'Symptoms', 'Duration', 'Severity', '7 of 10', 'No chest pain', 'Approved by the patient before sharing', 'Suggested questions', 'Check in', 'Complete', 'No-show', 'Visit notes'] },
  { path: '/clinic/visit/v6?state=no-summary', asClinic: true, mustInclude: ['The patient did not share a summary.'], mustNotInclude: ['Approved by the patient before sharing'] },
  { path: '/clinic/visit/v2', asClinic: true, mustInclude: ['Emeka Obi', 'The patient did not share a summary.'] },
  { path: '/clinic/schedule', asClinic: true, mustInclude: ['Schedule', 'Block time', 'Schedule settings'] },
  { path: '/clinic/profile', asClinic: true, mustInclude: ['Clinic profile', 'Details', 'Services', 'Doctors', 'Visible to patients', 'Add service', 'Publish'] },
  { path: '/app/does-not-exist', mustInclude: ['Page not found', 'Back to home'] },
]

let failed = false

for (const { path, expectRedirect, signedIn, asClinic, mustInclude, mustNotInclude } of specs) {
  try {
    const app = asClinic ? <App initialSession={CLINIC} /> : signedIn ? <App initialSession={KEMI} /> : <App />
    const html = renderToString(<MemoryRouter initialEntries={[path]}>{app}</MemoryRouter>)
    console.log(path, asClinic ? '(clinic)' : signedIn ? '(signed in)' : '', 'rendered', html.length, 'chars')
    if (expectRedirect) {
      if (html.length > 300) {
        console.error('FAIL: expected a redirect render for', path)
        failed = true
      }
    } else {
      if (html.length < 500) {
        console.error('FAIL: output suspiciously short for', path)
        failed = true
      }
      for (const text of mustInclude ?? []) {
        if (!html.includes(text)) {
          console.error('FAIL:', path, 'missing expected text:', text)
          failed = true
        }
      }
      for (const text of mustNotInclude ?? []) {
        if (html.includes(text)) {
          console.error('FAIL:', path, 'should not contain:', text)
          failed = true
        }
      }
    }
  } catch (err) {
    console.error('FAIL: render threw for', path)
    console.error(err)
    failed = true
  }
}

if (failed) process.exit(1)
console.log('SMOKE OK')
