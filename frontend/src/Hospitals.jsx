
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function Hospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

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

        setError(
          err.response?.data?.detail ||
          "Unable to load hospitals. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHospitals();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-blue-700">Loading hospitals...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-3xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/patient-dashboard")}
            className="font-semibold text-slate-700 hover:text-blue-700"
          >
            Dashboard
          </button>

          <button
            onClick={logout}
            className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-12">

        <div className="mb-10">
          <h2 className="text-3xl font-bold text-slate-900">
            Find Hospitals
          </h2>

          <p className="mt-3 text-slate-600">
            Explore approved hospitals and their affiliated doctors.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {!error && hospitals.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-xl font-semibold text-slate-800">
              No hospitals available
            </h3>

            <p className="mt-2 text-slate-500">
              Approved hospitals will appear here.
            </p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {hospitals.map((hospital) => (
            <div
              key={hospital.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >

              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-3xl">
                🏥
              </div>

              <h3 className="text-xl font-bold text-slate-900">
                {hospital.name}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {hospital.address}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {hospital.city}, {hospital.state}
              </p>

              <div className="my-5 border-t border-slate-200 pt-4">

                <h4 className="mb-3 font-semibold text-slate-800">
                  Affiliated Doctors
                </h4>

                {hospital.doctors?.length > 0 ? (
                  <div className="space-y-3">

                    {hospital.doctors.map((doctor) => (
                      <div
                        key={doctor.doctor_id}
                        className="rounded-lg bg-slate-50 p-3"
                      >
                        <p className="font-semibold text-slate-800">
                          Dr. {doctor.doctor_name || "Doctor"}
                        </p>

                        <p className="text-sm text-slate-500">
                          {doctor.designation}
                        </p>
                      </div>
                    ))}

                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    No affiliated doctors listed.
                  </p>
                )}

              </div>

              <div className="rounded-lg bg-green-50 px-3 py-2 text-center text-sm font-semibold text-green-700">
                Approved Hospital
              </div>

            </div>
          ))}

        </div>

      </main>
    </div>
  );
}

export default Hospitals;
