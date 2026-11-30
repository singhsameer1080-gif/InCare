
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function MyAppointments() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAppointments = async () => {
    try {
      const response = await api.get("hospitals/appointments/");
      setAppointments(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/login");
        return;
      }

      setError("Unable to load appointments.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const cancelAppointment = async (id) => {
    try {
      await api.patch(`hospitals/appointments/${id}/status/`, {
        status: "CANCELLED",
      });

      alert("Appointment cancelled successfully.");
      fetchAppointments();
    } catch (err) {
      alert(
        err.response?.data?.detail ||
        "Unable to cancel appointment."
      );
    }
  };

  if (loading) {
    return <div className="p-10 text-center">Loading appointments...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => navigate("/patient-dashboard")}
          className="mb-6 text-blue-600 hover:underline"
        >
          ← Back to Dashboard
        </button>

        <h1 className="mb-2 text-3xl font-bold text-slate-900">
          My Appointments
        </h1>

        <p className="mb-8 text-slate-500">
          View and manage your hospital appointments.
        </p>

        {error && (
          <p className="rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {!error && appointments.length === 0 && (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            <h2 className="text-xl font-semibold">
              No appointments yet
            </h2>
            <p className="mt-2 text-slate-500">
              Book an appointment with a doctor to see it here.
            </p>
            <button
              onClick={() => navigate("/book-appointment")}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
            >
              Book Appointment
            </button>
          </div>
        )}

        <div className="space-y-5">
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-slate-800">
                  {appointment.hospital_name}
                </h2>

                <span className="rounded-full bg-blue-100 px-4 py-1 text-sm font-semibold text-blue-700">
                  {appointment.status}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-slate-600">
                <p>Doctor: {appointment.doctor_name}</p>
                <p>Date: {appointment.appointment_date}</p>
                <p>Time: {appointment.appointment_time}</p>
                <p>Reason: {appointment.reason}</p>
              </div>

              {["PENDING", "CONFIRMED"].includes(appointment.status) && (
                <button
                  onClick={() => cancelAppointment(appointment.id)}
                  className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                  Cancel Appointment
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MyAppointments;
