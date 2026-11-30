
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./index.css";

import App from "./App.jsx";
import Login from "./Login.jsx";
import Register from "./Register.jsx";

import PatientDashboard from "./PatientDashboard.jsx";
import Hospitals from "./Hospitals.jsx";
import BookAppointment from "./BookAppointment.jsx";
import MyAppointments from "./MyAppointments.jsx";
import MedicalRecords from "./MedicalRecords.jsx";
import PatientConsent from "./PatientConsent.jsx";

import DoctorDashboard from "./DoctorDashboard.jsx";
import DoctorAppointments from "./DoctorAppointments.jsx";
import DoctorMedicalRecords from "./DoctorMedicalRecords.jsx";

import HospitalDashboard from "./HospitalDashboard.jsx";
import HospitalDoctors from "./HospitalDoctors.jsx";
import HospitalAppointments from "./HospitalAppointments.jsx";
import HospitalMedicalRecords from "./HospitalMedicalRecords.jsx";
import HospitalProfile from "./HospitalProfile.jsx";
import HospitalAuditLogs from "./HospitalAuditLogs.jsx";

import PlatformAdminDashboard from "./PlatformAdminDashboard.jsx";
import PlatformAdminUsers from "./PlatformAdminUsers.jsx";
import PlatformAdminDoctors from "./PlatformAdminDoctors.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/patient-dashboard" element={<PatientDashboard />} />
        <Route path="/hospitals" element={<Hospitals />} />
        <Route path="/book-appointment" element={<BookAppointment />} />
        <Route path="/my-appointments" element={<MyAppointments />} />
        <Route path="/medical-records" element={<MedicalRecords />} />
        <Route path="/patient-consent" element={<PatientConsent />} />

        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/doctor-appointments" element={<DoctorAppointments />} />
        <Route path="/doctor-medical-records" element={<DoctorMedicalRecords />} />

        <Route path="/hospital-dashboard" element={<HospitalDashboard />} />
        <Route path="/hospital-doctors" element={<HospitalDoctors />} />
        <Route path="/hospital-appointments" element={<HospitalAppointments />} />
        <Route path="/hospital-medical-records" element={<HospitalMedicalRecords />} />
        <Route path="/hospital-profile" element={<HospitalProfile />} />
        <Route path="/hospital-audit-logs" element={<HospitalAuditLogs />} />

        <Route
          path="/platform-admin-dashboard"
          element={<PlatformAdminDashboard />}
        />
        <Route
          path="/platform-admin-users"
          element={<PlatformAdminUsers />}
        />
        <Route
          path="/platform-admin-doctors"
          element={<PlatformAdminDoctors />}
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);

