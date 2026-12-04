import { Route, Routes } from 'react-router-dom'
import { ClinicShell, PatientShell } from './shell'
import { StoreProvider } from './store'
import type { Session } from './data'
import { Landing } from './screens/Landing'
import { SignUp } from './screens/SignUp'
import { Home } from './screens/Home'
import { CheckStart } from './screens/CheckStart'
import { CheckDescribe } from './screens/CheckDescribe'
import { CheckChat } from './screens/CheckChat'
import { TriageResult } from './screens/TriageResult'
import { EmergencyScreen } from './screens/EmergencyScreen'
import { HowSolaWorks } from './screens/HowSolaWorks'
import { NotFound } from './screens/NotFound'
import { FindCare } from './screens/FindCare'
import { ClinicProfileScreen } from './screens/ClinicProfileScreen'
import { BookAppointment } from './screens/BookAppointment'
import { BookDetails } from './screens/BookDetails'
import { BookPayment } from './screens/BookPayment'
import { BookedSuccess } from './screens/BookedSuccess'
import { MyAppointments } from './screens/MyAppointments'
import { ProfileSettings } from './screens/ProfileSettings'
import { AppointmentDetails } from './screens/AppointmentDetails'
import { History } from './screens/History'
import { Reminders } from './screens/Reminders'
import { ClinicDashboard } from './screens/ClinicDashboard'
import { ClinicVisit } from './screens/ClinicVisit'
import { ClinicSchedule } from './screens/ClinicSchedule'
import { ClinicProfileForm } from './screens/ClinicProfileForm'

export default function App({ initialSession }: { initialSession?: Session }) {
  return (
    <StoreProvider initialSession={initialSession}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/how-sola-works" element={<HowSolaWorks />} />
        <Route path="/app/emergency" element={<EmergencyScreen />} />
        <Route element={<PatientShell />}>
          <Route path="/app" element={<Home />} />
          <Route path="/app/check" element={<CheckStart />} />
          <Route path="/app/check/describe" element={<CheckDescribe />} />
          <Route path="/app/check/follow-ups" element={<CheckChat />} />
          <Route path="/app/check/result" element={<TriageResult />} />
          <Route path="/app/care" element={<FindCare />} />
          <Route path="/app/care/:clinicId" element={<ClinicProfileScreen />} />
          <Route path="/app/care/:clinicId/book" element={<BookAppointment />} />
          <Route path="/app/care/:clinicId/book/details" element={<BookDetails />} />
          <Route path="/app/care/:clinicId/book/payment" element={<BookPayment />} />
          <Route path="/app/booked/:apptId" element={<BookedSuccess />} />
          <Route path="/app/appointments" element={<MyAppointments />} />
          <Route path="/app/appointments/:apptId" element={<AppointmentDetails />} />
          <Route path="/app/history" element={<History />} />
          <Route path="/app/reminders" element={<Reminders />} />
          <Route path="/app/profile" element={<ProfileSettings />} />
          <Route path="/app/profile/:section" element={<ProfileSettings />} />
          <Route path="/app/how-sola-works" element={<HowSolaWorks />} />
        </Route>
        <Route element={<ClinicShell />}>
          <Route path="/clinic" element={<ClinicDashboard />} />
          <Route path="/clinic/visit/:visitId" element={<ClinicVisit />} />
          <Route path="/clinic/schedule" element={<ClinicSchedule />} />
          <Route path="/clinic/profile" element={<ClinicProfileForm />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </StoreProvider>
  )
}
