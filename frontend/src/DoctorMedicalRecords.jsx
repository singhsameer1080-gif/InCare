
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "./api";

function DoctorMedicalRecords() {
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [treatment, setTreatment] = useState("");
  const [clinicalNotes, setClinicalNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchData = async () => {
    try {
      const [appointmentResponse, recordResponse] = await Promise.all([
        api.get("hospitals/appointments/"),
        api.get("hospitals/medical-records/"),
      ]);

      setAppointments(
        Array.isArray(appointmentResponse.data)
          ? appointmentResponse.data
          : appointmentResponse.data.results || []
      );

      setRecords(
        Array.isArray(recordResponse.data)
          ? recordResponse.data
          : recordResponse.data.results || []
      );

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load medical records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const appointment = appointments.find(
      (item) => String(item.id) === selectedAppointment
    );

    if (!appointment) {
      setError("Please select a patient appointment.");
      return;
    }

    setSaving(true);

    try {
      await api.post("hospitals/medical-records/", {
        patient: appointment.patient,
        hospital: appointment.hospital,
        appointment: appointment.id,
        diagnosis,
        symptoms,
        treatment,
        clinical_notes: clinicalNotes,
      });

      setMessage("Medical record created successfully.");

      setSelectedAppointment("");
      setDiagnosis("");
      setSymptoms("");
      setTreatment("");
      setClinicalNotes("");

      await fetchData();
    } catch (err) {
      const data = err.response?.data;

      setError(
        typeof data === "string"
          ? data
          : data?.detail ||
            JSON.stringify(data) ||
            "Unable to create medical record. Check patient consent."
      );
    } finally {
      setSaving(false);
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
          Medical Records
        </h2>

        <p className="mb-8 mt-2 text-slate-500">
          Create and view medical records for patients who have granted
          you access.
        </p>

        {message && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 break-words rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <section className="mb-10 rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <h3 className="mb-6 text-2xl font-bold text-slate-900">
            Create Medical Record
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Select Patient Appointment
              </label>

              <select
                value={selectedAppointment}
                onChange={(e) => setSelectedAppointment(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-600"
              >
                <option value="">Select an appointment</option>

                {appointments.map((appointment) => (
                  <option key={appointment.id} value={appointment.id}>
                    {appointment.patient_name || "Patient"} —{" "}
                    {appointment.hospital_name} —{" "}
                    {appointment.appointment_date} (
                    {appointment.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Diagnosis
              </label>

              <input
                type="text"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                required
                placeholder="Enter diagnosis"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Symptoms
              </label>

              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                required
                rows="3"
                placeholder="Describe patient symptoms"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Treatment
              </label>

              <textarea
                value={treatment}
                onChange={(e) => setTreatment(e.target.value)}
                required
                rows="3"
                placeholder="Enter treatment details"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Clinical Notes
              </label>

              <textarea
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                rows="4"
                placeholder="Additional clinical notes (optional)"
                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-600"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-700 px-7 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Create Medical Record"}
            </button>
          </form>
        </section>

        <section>
          <h3 className="mb-5 text-2xl font-bold text-slate-900">
            Existing Medical Records
          </h3>

          {loading ? (
            <p>Loading records...</p>
          ) : records.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="text-slate-500">
                No authorized medical records found.
              </p>
            </div>
          ) : (
            <div className="grid gap-5">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="rounded-2xl bg-white p-6 shadow-sm"
                >
                  <h4 className="text-xl font-bold text-slate-900">
                    {record.patient_name || "Patient"}
                  </h4>

                  <p className="mt-2 text-slate-600">
                    Hospital: {record.hospital_name}
                  </p>

                  <p className="mt-3 text-slate-700">
                    <strong>Diagnosis:</strong> {record.diagnosis}
                  </p>

                  <p className="mt-2 text-slate-700">
                    <strong>Symptoms:</strong> {record.symptoms}
                  </p>

                  <p className="mt-2 text-slate-700">
                    <strong>Treatment:</strong> {record.treatment}
                  </p>

                  <p className="mt-2 text-slate-700">
                    <strong>Clinical Notes:</strong>{" "}
                    {record.clinical_notes || "None"}
                  </p>

                  <p className="mt-3 text-xs text-slate-400">
                    Record ID: {record.id}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default DoctorMedicalRecords;
