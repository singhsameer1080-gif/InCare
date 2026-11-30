
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "./api";

function HospitalAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await api.get("hospitals/audit-logs/");

      const data = response.data;
      setLogs(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error("Audit logs error:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load audit logs."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm">
        <h1 className="text-2xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>

        <Link
          to="/hospital-dashboard"
          className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >
          Back to Dashboard
        </Link>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-800">
            Hospital Audit Logs
          </h2>

          <p className="mt-2 text-slate-500">
            Monitor activities performed within your hospital.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Total Activities</p>

          <h3 className="mt-2 text-3xl font-bold text-blue-700">
            {logs.length}
          </h3>
        </div>

        {loading && (
          <p className="py-10 text-center text-slate-500">
            Loading audit logs...
          </p>
        )}

        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && logs.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-semibold text-slate-700">
              No activities found
            </h3>

            <p className="mt-2 text-slate-500">
              Hospital activities will appear here when recorded.
            </p>
          </div>
        )}

        {!loading && logs.length > 0 && (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="p-4">Activity</th>
                  <th className="p-4">Performed By</th>
                  <th className="p-4">Patient</th>
                  <th className="p-4">Details</th>
                  <th className="p-4">Date & Time</th>
                </tr>
              </thead>

              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-t border-slate-100">
                    <td className="p-4 font-semibold text-slate-800">
                      {log.action || "Activity"}
                    </td>

                    <td className="p-4 text-slate-600">
                      {log.actor_name || "N/A"}
                    </td>

                    <td className="p-4 text-slate-600">
                      {log.patient_name || "N/A"}
                    </td>

                    <td className="max-w-xs p-4 text-slate-600">
                      {typeof log.details === "string"
                        ? log.details
                        : JSON.stringify(log.details || {})}
                    </td>

                    <td className="whitespace-nowrap p-4 text-slate-500">
                      {formatDate(log.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </main>
    </div>
  );
}

export default HospitalAuditLogs;
