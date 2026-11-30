
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "./api";

function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchAppointments = async () => {
    try {
      const response = await api.get("hospitals/appointments/");
      setAppointments(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setMessage("");
      setError("");

      await api.patch(`hospitals/appointments/${id}/status/`, {
        status,
      });

      setMessage(`Appointment ${status.toLowerCase()} successfully.`);
      await fetchAppointments();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update appointment."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-3xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>

        <Link
          to="/doctor-dashboard"
          className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white hover:bg-blue-800"
        >
          Dashboard
        </Link>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-3xl font-bold text-slate-900">
          My Appointments
        </h2>

        <p className="mb-8 mt-2 text-slate-500">
          Review and manage your patient appointments.
        </p>

        {message && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p>Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-bold text-slate-800">
              No appointments found
            </h3>
            <p className="mt-2 text-slate-500">
              Patient appointments will appear here.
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
                      Hospital: {appointment.hospital_name}
                    </p>

                    <p className="mt-1 text-slate-600">
                      Date: {appointment.appointment_date}
                    </p>

                    <p className="mt-1 text-slate-600">
                      Time: {appointment.appointment_time}
                    </p>

                    <p className="mt-1 text-slate-600">
                      Reason: {appointment.reason}
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
                    {appointment.status}
                  </span>
                </div>

                {appointment.status === "PENDING" && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={() =>
                        updateStatus(appointment.id, "CONFIRMED")
                      }
                      className="rounded-lg bg-green-600 px-5 py-2 font-semibold text-white hover:bg-green-700"
                    >
                      Confirm
                    </button>

                    <button
                      onClick={() =>
                        updateStatus(appointment.id, "REJECTED")
                      }
                      className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default DoctorAppointments;
