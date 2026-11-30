
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "./api";

function HospitalAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("hospitals/appointments/");
        const data = response.data;

        setAppointments(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load appointments."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-100 text-green-700";
      case "PENDING":
        return "bg-amber-100 text-amber-700";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      case "COMPLETED":
        return "bg-blue-100 text-blue-700";
      case "CANCELLED":
        return "bg-slate-200 text-slate-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-3xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>

        <Link
          to="/hospital-dashboard"
          className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white hover:bg-blue-800"
        >
          Dashboard
        </Link>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-3xl font-bold text-slate-900">
          Hospital Appointment Management
        </h2>

        <p className="mb-8 mt-2 text-slate-500">
          View and monitor appointments booked at your hospital.
        </p>

        {loading ? (
          <p className="text-slate-600">Loading appointments...</p>
        ) : error ? (
          <div className="rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        ) : appointments.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-bold text-slate-800">
              No appointments found
            </h3>
            <p className="mt-2 text-slate-500">
              New hospital appointments will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-5">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {appointment.patient_name || "Patient"}
                    </h3>

                    <p className="mt-2 text-slate-600">
                      Doctor: {appointment.doctor_name || "Not available"}
                    </p>

                    <p className="mt-1 text-slate-600">
                      Hospital: {appointment.hospital_name || "Your hospital"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(
                      appointment.status
                    )}`}
                  >
                    {appointment.status}
                  </span>
                </div>

                <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <p className="text-sm text-slate-600">
                    <strong>Appointment ID:</strong> {appointment.id}
                  </p>

                  <p className="text-sm text-slate-600">
                    <strong>Date:</strong> {appointment.appointment_date}
                  </p>

                  <p className="text-sm text-slate-600">
                    <strong>Time:</strong> {appointment.appointment_time}
                  </p>

                  <p className="text-sm text-slate-600">
                    <strong>Reason:</strong> {appointment.reason || "Not specified"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default HospitalAppointments;
