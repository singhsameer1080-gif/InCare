
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function PatientDashboard() {
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const response = await api.get("accounts/patient/dashboard/");
        setPatient(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          navigate("/login");
          return;
        }

        setError(
          err.response?.data?.detail ||
          "Unable to load patient information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-semibold text-blue-700">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">
        <p className="text-red-600">{error}</p>
        <button
          onClick={handleLogout}
          className="rounded-lg bg-blue-700 px-5 py-2 text-white"
        >
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* NAVBAR */}
      <nav className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>

        <div className="flex items-center gap-4">
          <span className="font-medium text-slate-700">
            Patient Portal
          </span>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-50 px-4 py-2 font-semibold text-red-600 hover:bg-red-100"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-6 py-10">

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900">
            Welcome, {patient.full_name || patient.username}!
          </h2>

          <p className="mt-2 text-slate-500">
            Manage your healthcare from one place.
          </p>
        </div>

        {/* PATIENT PROFILE */}
        <section className="rounded-2xl bg-white p-8 shadow-sm">
          <h3 className="mb-6 text-xl font-bold text-slate-900">
            My Profile
          </h3>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            <div>
              <p className="text-sm text-slate-500">Username</p>
              <p className="mt-1 font-semibold text-slate-900">
                {patient.username}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Full Name</p>
              <p className="mt-1 font-semibold text-slate-900">
                {patient.full_name || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Email</p>
              <p className="mt-1 font-semibold text-slate-900">
                {patient.email || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Phone Number</p>
              <p className="mt-1 font-semibold text-slate-900">
                {patient.phone_number || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Account Role</p>
              <p className="mt-1 font-semibold text-slate-900">
                {patient.role}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Verification Status</p>
              <p className="mt-1 font-semibold text-slate-900">
                {patient.is_verified ? "Verified" : "Not verified"}
              </p>
            </div>

          </div>
        </section>

        {/* DASHBOARD CARDS */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900">
              My Profile
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              View your personal details.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900">
              Appointments
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Book and manage appointments.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900">
              Medical Records
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              View your health records.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900">
              Doctor Access
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Manage medical record consent.
            </p>
          </div>

        </div>

        {/* FIND HOSPITALS */}
        <section className="mt-8 rounded-2xl bg-blue-700 p-8 text-white shadow-sm">

          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">

            <div>
              <h3 className="text-2xl font-bold">
                Find a Hospital
              </h3>

              <p className="mt-2 text-blue-100">
                Explore approved hospitals and their affiliated doctors.
              </p>
            </div>

            <button
              onClick={() => navigate("/hospitals")}
              className="rounded-lg bg-white px-6 py-3 font-bold text-blue-700 transition hover:bg-blue-50"
            >
              Explore Hospitals →
            </button>

          </div>

        </section>

        {/* ACCOUNT INFORMATION */}
        <section className="mt-8 rounded-2xl bg-white p-8 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900">
            Account Information
          </h3>

          <p className="mt-3 text-slate-500">
            Registered on:{" "}
            {patient.registered_on
              ? new Date(patient.registered_on).toLocaleDateString()
              : "Not available"}
          </p>
        </section>

      </main>
    </div>
  );
}

export default PatientDashboard;
