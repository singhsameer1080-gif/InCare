
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function PatientConsent() {
  const navigate = useNavigate();

  const [hospitals, setHospitals] = useState([]);
  const [consents, setConsents] = useState([]);
  const [hospitalId, setHospitalId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const selectedHospital = hospitals.find(
    (hospital) => String(hospital.id) === String(hospitalId)
  );

  const doctors = selectedHospital?.doctors || [];

  const fetchData = async () => {
    try {
      setError("");

      const [hospitalResponse, consentResponse] = await Promise.all([
        api.get("hospitals/patient/hospitals/"),
        api.get("hospitals/record-access/"),
      ]);

      const hospitalData = hospitalResponse.data;
      const consentData = consentResponse.data;

      setHospitals(
        Array.isArray(hospitalData)
          ? hospitalData
          : hospitalData.results || []
      );

      setConsents(
        Array.isArray(consentData)
          ? consentData
          : consentData.results || []
      );
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.detail ||
        "Unable to load consent information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const grantConsent = async (e) => {
    e.preventDefault();

    if (!hospitalId || !doctorId) {
      setError("Please select a hospital and doctor.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      await api.post("hospitals/record-access/", {
        doctor: Number(doctorId),
        hospital: Number(hospitalId),
      });

      setMessage("Consent granted successfully.");
      setHospitalId("");
      setDoctorId("");

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        JSON.stringify(err.response?.data) ||
        "Unable to grant consent."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const revokeConsent = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to revoke this doctor's access?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`hospitals/record-access/${id}/`);

      setMessage("Consent revoked successfully.");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to revoke consent."
      );
    }
  };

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

      <main className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="text-3xl font-bold text-slate-900">
          Medical Record Permissions
        </h2>

        <p className="mb-8 mt-2 text-slate-500">
          Choose which doctors can access your medical records.
          You can revoke access at any time.
        </p>

        {error && (
          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </div>
        )}

        <section className="mb-10 rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-xl font-bold text-slate-900">
            Grant Doctor Access
          </h3>

          {loading ? (
            <p className="text-slate-500">Loading hospitals...</p>
          ) : (
            <form onSubmit={grantConsent} className="space-y-5">
              <div>
                <label className="mb-2 block font-semibold text-slate-700">
                  Select Hospital
                </label>

                <select
                  value={hospitalId}
                  onChange={(e) => {
                    setHospitalId(e.target.value);
                    setDoctorId("");
                  }}
                  className="w-full rounded-lg border border-slate-300 p-3"
                  required
                >
                  <option value="">Choose a hospital</option>

                  {hospitals.map((hospital) => (
                    <option key={hospital.id} value={hospital.id}>
                      {hospital.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block font-semibold text-slate-700">
                  Select Doctor
                </label>

                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3"
                  required
                  disabled={!hospitalId}
                >
                  <option value="">Choose a doctor</option>

                  {doctors.map((doctor) => (
                    <option
                      key={doctor.doctor_id}
                      value={doctor.doctor_id}
                    >
                      {doctor.doctor_name} - {doctor.designation}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {submitting ? "Granting..." : "Grant Consent"}
              </button>
            </form>
          )}
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-xl font-bold text-slate-900">
            Your Consent History
          </h3>

          {loading ? (
            <p className="text-slate-500">Loading permissions...</p>
          ) : consents.length === 0 ? (
            <p className="text-slate-500">
              You have not granted access to any doctors yet.
            </p>
          ) : (
            <div className="space-y-4">
              {consents.map((consent) => (
                <div
                  key={consent.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-5 md:flex-row md:items-center"
                >
                  <div>
                    <h4 className="font-bold text-slate-900">
                      {consent.doctor_name || "Doctor"}
                    </h4>

                    <p className="text-sm text-slate-500">
                      {consent.hospital_name || "Hospital"}
                    </p>

                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        consent.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {consent.is_active ? "Active" : "Revoked"}
                    </span>
                  </div>

                  {consent.is_active && (
                    <button
                      onClick={() => revokeConsent(consent.id)}
                      className="rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-600 hover:bg-red-50"
                    >
                      Revoke Access
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default PatientConsent;
