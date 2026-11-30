
import { useEffect, useState } from "react";
import api from "./api";

function PlatformAdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("ALL");

  const fetchDoctors = async () => {
    try {
      const response = await api.get("accounts/platform-admin/doctors/");
      setDoctors(response.data);
    } catch (error) {
      setMessage("Unable to load doctor applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const updateVerification = async (doctorId, verificationStatus) => {
    const action = verificationStatus === "VERIFIED" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this doctor?`)) {
      return;
    }

    try {
      await api.patch(
        `accounts/platform-admin/doctors/${doctorId}/verification/`,
        { verification_status: verificationStatus }
      );

      setMessage(`Doctor ${action}d successfully.`);
      fetchDoctors();
    } catch (error) {
      setMessage(
        error.response?.data?.error || "Unable to update verification status."
      );
    }
  };

  const filteredDoctors = doctors.filter((doctor) => {
    return filter === "ALL" || doctor.verification_status === filter;
  });

  const counts = {
    total: doctors.length,
    pending: doctors.filter(
      (doctor) => doctor.verification_status === "PENDING"
    ).length,
    verified: doctors.filter(
      (doctor) => doctor.verification_status === "VERIFIED"
    ).length,
    rejected: doctors.filter(
      (doctor) => doctor.verification_status === "REJECTED"
    ).length,
  };

  const statusStyle = (status) => {
    if (status === "VERIFIED") return "bg-green-100 text-green-700";
    if (status === "REJECTED") return "bg-red-100 text-red-700";
    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Doctor Verification
            </h1>
            <p className="mt-2 text-slate-500">
              Review and manage doctor verification applications.
            </p>
          </div>

          <button
            onClick={() => (window.location.href = "/platform-admin-dashboard")}
            className="rounded-lg bg-slate-900 px-5 py-3 text-white hover:bg-slate-700"
          >
            Back to Dashboard
          </button>
        </div>

        {message && (
          <div className="mb-6 rounded-lg bg-blue-50 p-4 text-blue-700">
            {message}
          </div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Doctors", value: counts.total },
            { label: "Pending", value: counts.pending },
            { label: "Verified", value: counts.verified },
            { label: "Rejected", value: counts.rejected },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">{item.label}</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {item.value}
              </h2>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900">
            Doctor Applications
          </h2>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2"
          >
            <option value="ALL">All Doctors</option>
            <option value="PENDING">Pending</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {loading ? (
          <p className="p-6 text-slate-500">Loading doctors...</p>
        ) : filteredDoctors.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800">
              No doctor applications found
            </h3>
            <p className="mt-2 text-slate-500">
              Doctor applications will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="p-4">Doctor</th>
                  <th className="p-4">Registration No.</th>
                  <th className="p-4">Qualification</th>
                  <th className="p-4">Specialization</th>
                  <th className="p-4">Experience</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDoctors.map((doctor) => (
                  <tr key={doctor.id} className="border-t border-slate-100">
                    <td className="p-4">
                      <p className="font-semibold text-slate-900">
                        {doctor.full_name || doctor.username}
                      </p>
                      <p className="text-xs text-slate-500">
                        {doctor.email}
                      </p>
                    </td>

                    <td className="p-4">{doctor.medical_registration_number}</td>
                    <td className="p-4">{doctor.qualification}</td>
                    <td className="p-4">{doctor.specialization}</td>
                    <td className="p-4">
                      {doctor.years_of_experience} years
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                          doctor.verification_status
                        )}`}
                      >
                        {doctor.verification_status}
                      </span>
                    </td>

                    <td className="p-4">
                      {doctor.verification_status === "PENDING" ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              updateVerification(doctor.id, "VERIFIED")
                            }
                            className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
                          >
                            Verify
                          </button>

                          <button
                            onClick={() =>
                              updateVerification(doctor.id, "REJECTED")
                            }
                            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400">No action</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-5 text-xs text-slate-500">
          Verify medical registration details against the relevant official
          medical council records before approving a doctor.
        </p>
      </div>
    </div>
  );
}

export default PlatformAdminDoctors;
