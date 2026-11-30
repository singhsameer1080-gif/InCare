
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function HospitalDashboard() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHospitalData = async () => {
      try {
        const [appointmentResponse, recordResponse] = await Promise.all([
          api.get("hospitals/appointments/"),
          api.get("hospitals/medical-records/"),
        ]);

        const appointmentData = appointmentResponse.data;
        const recordData = recordResponse.data;

        setAppointments(
          Array.isArray(appointmentData)
            ? appointmentData
            : appointmentData.results || []
        );

        setRecords(
          Array.isArray(recordData)
            ? recordData
            : recordData.results || []
        );
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load hospital dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHospitalData();
  }, []);

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  const pendingAppointments = appointments.filter(
    (appointment) => appointment.status === "PENDING"
  ).length;

  const confirmedAppointments = appointments.filter(
    (appointment) => appointment.status === "CONFIRMED"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-3xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>

        <button
          onClick={logout}
          className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
        >
          Logout
        </button>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-3xl font-bold text-slate-900">
          Hospital Admin Dashboard
        </h2>

        <p className="mb-8 mt-2 text-slate-500">
          Monitor your hospital's appointments and medical records.
        </p>

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* QUICK ACTIONS */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <button
            onClick={() => navigate("/hospital-doctors")}
            className="rounded-xl bg-blue-700 p-5 text-left font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            <span className="block text-xl">Manage Doctors</span>
            <span className="mt-2 block text-sm font-normal text-blue-100">
              View and review doctor affiliation requests
            </span>
          </button>

          <button
            onClick={() => navigate("/hospital-appointments")}
            className="rounded-xl bg-green-700 p-5 text-left font-semibold text-white shadow-sm transition hover:bg-green-800"
          >
            <span className="block text-xl">Manage Appointments</span>
            <span className="mt-2 block text-sm font-normal text-green-100">
              View and manage hospital appointments
            </span>
          </button>

          <button
            onClick={() => navigate("/hospital-medical-records")}
            className="rounded-xl bg-purple-700 p-5 text-left font-semibold text-white shadow-sm transition hover:bg-purple-800"
          >
            <span className="block text-xl">Medical Records</span>
            <span className="mt-2 block text-sm font-normal text-purple-100">
              View and search medical records
            </span>
          </button>

          <button
            onClick={() => navigate("/hospital-profile")}
            className="rounded-xl bg-slate-800 p-5 text-left font-semibold text-white shadow-sm transition hover:bg-slate-900"
          >
            <span className="block text-xl">Hospital Profile</span>
            <span className="mt-2 block text-sm font-normal text-slate-200">
              View hospital registration and contact details
            </span>
          </button>

          <button
            onClick={() => navigate("/hospital-audit-logs")}
            className="rounded-xl bg-amber-600 p-5 text-left font-semibold text-white shadow-sm transition hover:bg-amber-700"
          >
            <span className="block text-xl">Audit Logs</span>
            <span className="mt-2 block text-sm font-normal text-amber-100">
              Monitor hospital activities and access history
            </span>
          </button>
        </section>

        {loading ? (
          <p>Loading hospital information...</p>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-slate-500">Total Appointments</p>
                <h3 className="mt-2 text-3xl font-bold text-blue-700">
                  {appointments.length}
                </h3>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-slate-500">Pending</p>
                <h3 className="mt-2 text-3xl font-bold text-amber-600">
                  {pendingAppointments}
                </h3>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-slate-500">Confirmed</p>
                <h3 className="mt-2 text-3xl font-bold text-green-600">
                  {confirmedAppointments}
                </h3>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-slate-500">Medical Records</p>
                <h3 className="mt-2 text-3xl font-bold text-purple-700">
                  {records.length}
                </h3>
              </div>
            </div>

            <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-2xl font-bold text-slate-900">
                Recent Appointments
              </h3>

              {appointments.length === 0 ? (
                <p className="text-slate-500">No appointments found.</p>
              ) : (
                <div className="space-y-4">
                  {appointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <h4 className="font-bold text-slate-900">
                            {appointment.patient_name || "Patient"}
                          </h4>

                          <p className="mt-1 text-sm text-slate-500">
                            Doctor: {appointment.doctor_name || "Not available"}
                          </p>

                          <p className="text-sm text-slate-500">
                            Date: {appointment.appointment_date}
                          </p>

                          <p className="text-sm text-slate-500">
                            Time: {appointment.appointment_time}
                          </p>
                        </div>

                        <span className="h-fit rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                          {appointment.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-2xl font-bold text-slate-900">
                Medical Records
              </h3>

              {records.length === 0 ? (
                <p className="text-slate-500">No medical records found.</p>
              ) : (
                <div className="space-y-4">
                  {records.map((record) => (
                    <div
                      key={record.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <h4 className="font-bold text-slate-900">
                        {record.patient_name || "Patient"}
                      </h4>

                      <p className="mt-1 text-slate-600">
                        Diagnosis: {record.diagnosis}
                      </p>

                      <p className="text-sm text-slate-500">
                        Doctor: {record.doctor_name || "Not available"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default HospitalDashboard;
