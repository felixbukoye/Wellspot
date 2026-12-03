import { Route, Routes } from 'react-router-dom'
import { ClinicShell, PatientShell } from './shell'
import { StoreProvider } from './store'
import { Landing } from './screens/Landing'
import { SignUp } from './screens/SignUp'
import { Home } from './screens/Home'
import { CheckSymptoms } from './screens/CheckSymptoms'
import { TriageResult } from './screens/TriageResult'
import { EmergencyScreen } from './screens/EmergencyScreen'
import { FindCare } from './screens/FindCare'
import { ClinicProfileScreen } from './screens/ClinicProfileScreen'
import { BookAppointment } from './screens/BookAppointment'
import { BookedSuccess } from './screens/BookedSuccess'
import { MyAppointments } from './screens/MyAppointments'
import { Reminders } from './screens/Reminders'
import { ClinicDashboard } from './screens/ClinicDashboard'
import { ClinicSchedule } from './screens/ClinicSchedule'
import { ClinicProfileForm } from './screens/ClinicProfileForm'

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/signup" element={<SignUp />} />
        <Route element={<PatientShell />}>
          <Route path="/app" element={<Home />} />
          <Route path="/app/check" element={<CheckSymptoms />} />
          <Route path="/app/check/result" element={<TriageResult />} />
          <Route path="/app/care" element={<FindCare />} />
          <Route path="/app/care/:clinicId" element={<ClinicProfileScreen />} />
          <Route path="/app/care/:clinicId/book" element={<BookAppointment />} />
          <Route path="/app/booked/:apptId" element={<BookedSuccess />} />
          <Route path="/app/appointments" element={<MyAppointments />} />
          <Route path="/app/reminders" element={<Reminders />} />
          <Route path="/app/emergency" element={<EmergencyScreen />} />
        </Route>
        <Route element={<ClinicShell />}>
          <Route path="/clinic" element={<ClinicDashboard />} />
          <Route path="/clinic/schedule" element={<ClinicSchedule />} />
          <Route path="/clinic/profile" element={<ClinicProfileForm />} />
        </Route>
      </Routes>
    </StoreProvider>
  )
}
