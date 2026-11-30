
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function PlatformAdminDashboard() {
  const navigate = useNavigate();

  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchHospitals = async () => {
    try {
      setLoading(true);
      const response = await api.get("hospitals/platform-admin/hospitals/");
      setHospitals(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Unable to load hospitals."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const updateHospitalStatus = async (hospitalId, newStatus) => {
    try {
      setUpdatingId(hospitalId);

      await api.patch(`hospitals/review/${hospitalId}/`, {
        status: newStatus,
      });

      await fetchHospitals();
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Unable to update hospital status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  const pendingCount = hospitals.filter(
    (hospital) => hospital.status === "PENDING"
  ).length;

  const approvedCount = hospitals.filter(
    (hospital) => hospital.status === "APPROVED"
  ).length;

  const rejectedCount = hospitals.filter(
    (hospital) => hospital.status === "REJECTED"
  ).length;

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-3xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-slate-700">
            Platform Admin
          </span>

          <button
            onClick={() => navigate("/platform-admin-users")}
            className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white hover:bg-blue-800"
          >
            Manage Users
          </button>

          <button
            onClick={() => navigate("/platform-admin-doctors")}
            className="rounded-lg bg-purple-700 px-5 py-2 font-semibold text-white hover:bg-purple-800"
          >
            Doctor Verification
          </button>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900">
            Platform Admin Dashboard
          </h2>

          <p className="mt-2 text-slate-500">
            Manage hospital registrations, doctor verification and users.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Hospitals</p>
            <h3 className="mt-2 text-3xl font-bold text-slate-900">
              {hospitals.length}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Pending</p>
            <h3 className="mt-2 text-3xl font-bold text-amber-600">
              {pendingCount}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Approved</p>
            <h3 className="mt-2 text-3xl font-bold text-green-600">
              {approvedCount}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Rejected</p>
            <h3 className="mt-2 text-3xl font-bold text-red-600">
              {rejectedCount}
            </h3>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                Hospital Registrations
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Review and manage registered hospitals.
              </p>
            </div>

            <button
              onClick={fetchHospitals}
              className="rounded-lg border border-blue-600 px-4 py-2 font-semibold text-blue-700 hover:bg-blue-50"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="py-8 text-center text-slate-500">
              Loading hospitals...
            </p>
          ) : hospitals.length === 0 ? (
            <p className="py-8 text-center text-slate-500">
              No hospitals registered yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-b bg-slate-50 text-sm text-slate-600">
                    <th className="p-4">Hospital</th>
                    <th className="p-4">Registration No.</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {hospitals.map((hospital) => (
                    <tr key={hospital.id} className="border-b">
                      <td className="p-4">
                        <p className="font-semibold text-slate-900">
                          {hospital.name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {hospital.email}
                        </p>
                      </td>

                      <td className="p-4 text-sm text-slate-700">
                        {hospital.registration_number}
                      </td>

                      <td className="p-4 text-sm text-slate-700">
                        {hospital.city}, {hospital.state}
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            hospital.status === "APPROVED"
                              ? "bg-green-100 text-green-700"
                              : hospital.status === "REJECTED"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {hospital.status}
                        </span>
                      </td>

                      <td className="p-4">
                        {hospital.status === "PENDING" ? (
                          <div className="flex gap-2">
                            <button
                              disabled={updatingId === hospital.id}
                              onClick={() =>
                                updateHospitalStatus(hospital.id, "APPROVED")
                              }
                              className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              Approve
                            </button>

                            <button
                              disabled={updatingId === hospital.id}
                              onClick={() =>
                                updateHospitalStatus(hospital.id, "REJECTED")
                              }
                              className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400">
                            No action required
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default PlatformAdminDashboard;
