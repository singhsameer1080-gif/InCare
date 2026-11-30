
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "./api";

function HospitalProfile() {
  const [hospital, setHospital] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone_number: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    description: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get("hospitals/profile/");

      setHospital(response.data);

      setFormData({
        name: response.data.name || "",
        email: response.data.email || "",
        phone_number: response.data.phone_number || "",
        address: response.data.address || "",
        city: response.data.city || "",
        state: response.data.state || "",
        pincode: response.data.pincode || "",
        description: response.data.description || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Unable to load hospital profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.patch("hospitals/profile/", formData);

      setSuccess("Hospital details updated successfully.");

      await fetchProfile();
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Unable to update hospital details."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-10 text-center">
        Loading hospital profile...
      </div>
    );
  }

  if (error && !hospital) {
    return (
      <div className="min-h-screen bg-slate-50 p-10">
        <p className="rounded-lg bg-red-100 p-4 text-red-700">
          {error}
        </p>

        <Link
          to="/hospital-dashboard"
          className="mt-5 inline-block text-blue-700"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!hospital) return null;

  return (
    <div className="min-h-screen bg-slate-50">

      {/* NAVBAR */}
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

      <main className="mx-auto max-w-5xl px-6 py-12">

        <h2 className="text-3xl font-bold text-slate-900">
          Hospital Settings
        </h2>

        <p className="mb-8 mt-2 text-slate-500">
          Manage your hospital profile and contact information.
        </p>

        {/* HOSPITAL INFORMATION */}
        <section className="mb-8 rounded-2xl bg-white p-8 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">

            <div>
              <h3 className="text-2xl font-bold text-slate-900">
                {hospital.name}
              </h3>

              <p className="mt-1 text-slate-500">
                Registration Number: {hospital.registration_number}
              </p>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                hospital.status === "APPROVED"
                  ? "bg-green-100 text-green-700"
                  : hospital.status === "REJECTED"
                  ? "bg-red-100 text-red-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {hospital.status}
            </span>

          </div>

          <form onSubmit={handleSubmit} className="mt-8">

            {error && (
              <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-6 rounded-lg bg-green-100 p-4 text-green-700">
                {success}
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2">

              <FormField
                label="Hospital Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <FormField
                label="Hospital Email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                required
              />

              <FormField
                label="Phone Number"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                required
              />

              <FormField
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
              />

              <FormField
                label="City"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
              />

              <FormField
                label="State"
                name="state"
                value={formData.state}
                onChange={handleChange}
                required
              />

              <FormField
                label="Pincode"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                required
              />

            </div>

            <div className="mt-6">

              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Hospital Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Describe your hospital and its services..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-8 rounded-xl bg-blue-700 px-8 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>

          </form>

        </section>

        {/* ADMIN INFORMATION */}
        <section className="rounded-2xl bg-white p-8 shadow-sm">

          <h3 className="mb-6 text-xl font-bold text-slate-900">
            Hospital Administrator Information
          </h3>

          <div className="grid gap-6 sm:grid-cols-2">

            <ProfileField
              label="Admin Username"
              value={hospital.admin_username}
            />

            <ProfileField
              label="Admin Email"
              value={hospital.admin_email}
            />

          </div>

          <div className="mt-8 border-t pt-6 text-sm text-slate-500">

            <p>
              Registration Created:{" "}
              {new Date(hospital.created_at).toLocaleString()}
            </p>

            <p className="mt-2">
              Last Updated:{" "}
              {new Date(hospital.updated_at).toLocaleString()}
            </p>

          </div>

        </section>

      </main>
    </div>
  );
}


function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}


function ProfileField({ label, value }) {
  return (
    <div>
      <p className="text-sm font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words font-semibold text-slate-900">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default HospitalProfile;
