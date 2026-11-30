
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function DoctorDashboard() {
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const response = await api.get("accounts/doctor/dashboard/");
        setDoctor(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.detail ||
          "Unable to load doctor dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading doctor dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-3xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>

        <button
          onClick={logout}
          className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
        >
          Logout
        </button>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-12">
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {doctor && (
          <>
            <h2 className="text-3xl font-bold text-slate-900">
              Welcome, Dr. {doctor.full_name || doctor.username}
            </h2>

            <p className="mb-8 mt-2 text-slate-500">
              Manage your professional profile and patient care.
            </p>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-xl font-bold text-slate-900">
                  Doctor Profile
                </h3>

                <div className="space-y-3 text-slate-600">
                  <p><strong>Name:</strong> {doctor.full_name || doctor.username}</p>
                  <p><strong>Email:</strong> {doctor.email}</p>
                  <p><strong>Phone:</strong> {doctor.phone_number || "Not provided"}</p>
                  <p><strong>Specialization:</strong> {doctor.specialization}</p>
                  <p><strong>Qualification:</strong> {doctor.qualification}</p>
                  <p><strong>Experience:</strong> {doctor.years_of_experience} years</p>
                  <p><strong>Registration Number:</strong> {doctor.medical_registration_number}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-xl font-bold text-slate-900">
                  Verification Status
                </h3>

                <p className="text-slate-600">
                  Your verification status:
                </p>

                <span className="mt-3 inline-block rounded-full bg-blue-100 px-4 py-2 font-semibold text-blue-700">
                  {doctor.verification_status}
                </span>

                <p className="mt-4 text-sm text-slate-500">
                  Only verified doctors with approved hospital affiliations
                  can provide medical services through InCare.
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <button
                onClick={() => navigate("/doctor-appointments")}
                className="rounded-2xl bg-blue-700 p-6 text-left text-white shadow-sm transition hover:bg-blue-800"
              >
                <h3 className="text-xl font-bold">
                  My Appointments
                </h3>
                <p className="mt-2 text-blue-100">
                  View and manage patient appointments.
                </p>
              </button>

              <button
                onClick={() => navigate("/doctor-medical-records")}
                className="rounded-2xl bg-white p-6 text-left shadow-sm transition hover:shadow-md"
              >
                <h3 className="text-xl font-bold text-slate-900">
                  Medical Records
                </h3>
                <p className="mt-2 text-slate-500">
                  Create and manage authorized patient records.
                </p>
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default DoctorDashboard;
