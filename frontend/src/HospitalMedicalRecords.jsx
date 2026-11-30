
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "./api";

function HospitalMedicalRecords() {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const response = await api.get("hospitals/medical-records/");
        const data = response.data;

        setRecords(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          "Unable to load medical records."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, []);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return records;

    return records.filter((record) =>
      [
        record.patient_name,
        record.doctor_name,
        record.diagnosis,
        record.symptoms,
        record.treatment,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [records, search]);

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
          Hospital Medical Records
        </h2>

        <p className="mb-8 mt-2 text-slate-500">
          View and search medical records maintained by your hospital.
        </p>

        <div className="mb-8 rounded-2xl bg-white p-5 shadow-sm">
          <label
            htmlFor="record-search"
            className="mb-2 block font-semibold text-slate-700"
          >
            Search Medical Records
          </label>

          <input
            id="record-search"
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search patient, doctor, diagnosis, symptoms..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />

          <p className="mt-3 text-sm text-slate-500">
            Showing {filteredRecords.length} of {records.length} records
          </p>
        </div>

        {loading ? (
          <p className="text-slate-600">Loading medical records...</p>
        ) : error ? (
          <div className="rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-bold text-slate-800">
              No medical records found
            </h3>

            <p className="mt-2 text-slate-500">
              Try another search or check back when records are available.
            </p>
          </div>
        ) : (
          <div className="grid gap-5">
            {filteredRecords.map((record) => (
              <article
                key={record.id}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {record.patient_name || "Patient"}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Record ID: {record.id}
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
                    Medical Record
                  </span>
                </div>

                <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-slate-500">Doctor</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {record.doctor_name || "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Diagnosis</p>
                    <p className="mt-1 font-semibold text-slate-800">
                      {record.diagnosis || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Symptoms</p>
                    <p className="mt-1 text-slate-700">
                      {record.symptoms || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Treatment</p>
                    <p className="mt-1 text-slate-700">
                      {record.treatment || "Not specified"}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-sm text-slate-500">Clinical Notes</p>
                    <p className="mt-1 text-slate-700">
                      {record.clinical_notes || "No clinical notes"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">Created On</p>
                    <p className="mt-1 text-slate-700">
                      {record.created_at
                        ? new Date(record.created_at).toLocaleString()
                        : "Not available"}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default HospitalMedicalRecords;
