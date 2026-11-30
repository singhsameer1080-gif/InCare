

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function BookAppointment() {
  const navigate = useNavigate();

  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [hospital, setHospital] = useState("");
  const [doctor, setDoctor] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const response = await api.get("hospitals/patient/hospitals/");
        setHospitals(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          navigate("/login");
          return;
        }
        setError("Unable to load hospitals.");
      } finally {
        setLoading(false);
      }
    };

    fetchHospitals();
  }, [navigate]);

  useEffect(() => {
    const selectedHospital = hospitals.find(
      (item) => String(item.id) === String(hospital)
    );

    setDoctors(selectedHospital?.doctors || []);
    setDoctor("");
  }, [hospital, hospitals]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!hospital || !doctor || !appointmentDate || !appointmentTime || !reason.trim()) {
      setError("Please complete all fields.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("hospitals/appointments/", {
        hospital: Number(hospital),
        doctor: Number(doctor),
        appointment_date: appointmentDate,
        appointment_time: appointmentTime,
        reason: reason.trim(),
      });

      setSuccess("Appointment booked successfully!");
      setHospital("");
      setDoctor("");
      setAppointmentDate("");
      setAppointmentTime("");
      setReason("");
    } catch (err) {
      const data = err.response?.data;
      setError(
        data?.detail ||
        data?.error ||
        (data ? JSON.stringify(data) : "Unable to book appointment.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-center">Loading hospitals...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-3xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>
        <button
          onClick={() => navigate("/patient-dashboard")}
          className="font-semibold text-slate-700 hover:text-blue-700"
        >
          Dashboard
        </button>
      </nav>

      <main className="mx-auto max-w-2xl px-6 py-12">
        <h2 className="mb-2 text-3xl font-bold text-slate-900">
          Book an Appointment
        </h2>
        <p className="mb-8 text-slate-500">
          Choose a hospital and doctor for your consultation.
        </p>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
            {success}
            <button
              onClick={() => navigate("/my-appointments")}
              className="ml-2 font-bold underline"
            >
              View appointments
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-white p-7 shadow-sm">
          <div>
            <label className="mb-2 block font-semibold">Hospital</label>
            <select
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3"
              required
            >
              <option value="">Select hospital</option>
              {hospitals.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold">Doctor</label>
            <select
              value={doctor}
              onChange={(e) => setDoctor(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3"
              disabled={!hospital || doctors.length === 0}
              required
            >
              <option value="">Select doctor</option>
              {doctors.map((item) => (
                <option key={item.doctor_id} value={item.doctor_id}>
                  {item.doctor_name} — {item.designation}
                </option>
              ))}
            </select>
            {hospital && doctors.length === 0 && (
              <p className="mt-2 text-sm text-amber-600">
                No approved doctors are available at this hospital.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-semibold">Appointment Date</label>
            <input
              type="date"
              value={appointmentDate}
              min={new Date().toLocaleDateString("en-CA")}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Appointment Time</label>
            <input
              type="time"
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Reason for Visit</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows="4"
              placeholder="Describe your reason for consultation"
              className="w-full rounded-lg border border-slate-300 p-3"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Booking..." : "Book Appointment"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default BookAppointment;
