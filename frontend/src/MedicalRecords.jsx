
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function MedicalRecords() {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const response = await api.get("hospitals/medical-records/");
        const data = response.data;

        setRecords(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.detail ||
          "Unable to load medical records."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, [navigate]);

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

      <main className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-3xl font-bold text-slate-900">
          My Medical Records
        </h2>

        <p className="mb-8 mt-2 text-slate-500">
          View your medical history and treatment records.
        </p>

        {loading && (
          <p className="text-blue-700">Loading medical records...</p>
        )}

        {error && (
          <div className="rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && records.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-bold text-slate-800">
              No medical records found
            </h3>
            <p className="mt-2 text-slate-500">
              Your medical records will appear here when a doctor creates them.
            </p>
          </div>
        )}

        {!loading && !error && records.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            {records.map((record) => (
              <div
                key={record.id}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">
                    Medical Record #{record.id}
                  </h3>
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                    Medical Record
                  </span>
                </div>

                <div className="space-y-3 text-sm text-slate-600">
                  <p>
                    <strong className="text-slate-900">Diagnosis:</strong>{" "}
                    {record.diagnosis || "Not provided"}
                  </p>

                  <p>
                    <strong className="text-slate-900">Symptoms:</strong>{" "}
                    {record.symptoms || "Not provided"}
                  </p>

                  <p>
                    <strong className="text-slate-900">Treatment:</strong>{" "}
                    {record.treatment || "Not provided"}
                  </p>

                  <p>
                    <strong className="text-slate-900">Clinical Notes:</strong>{" "}
                    {record.clinical_notes || "Not provided"}
                  </p>

                  <p>
                    <strong className="text-slate-900">Doctor:</strong>{" "}
                    {record.doctor_name || "Not provided"}
                  </p>

                  <p>
                    <strong className="text-slate-900">Hospital:</strong>{" "}
                    {record.hospital_name || "Not provided"}
                  </p>

                  <p>
                    <strong className="text-slate-900">Record Date:</strong>{" "}
                    {record.created_at
                      ? new Date(record.created_at).toLocaleDateString()
                      : "Not provided"}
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

export default MedicalRecords;
