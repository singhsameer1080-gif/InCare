
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./api";

const initialData = {
  username: "",
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  phone_number: "",
  medical_registration_number: "",
  qualification: "",
  specialization: "",
  years_of_experience: "",
  bio: "",
  name: "",
  registration_number: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  description: "",
};

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("PATIENT");
  const [formData, setFormData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setFormData(initialData);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    let endpoint = "";
    let payload = {};

    if (role === "PATIENT") {
      endpoint = "accounts/register/";

      payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name,
      };
    }

    if (role === "DOCTOR") {
      endpoint = "accounts/doctor/register/";

      payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone_number: formData.phone_number,
        medical_registration_number: formData.medical_registration_number,
        qualification: formData.qualification,
        specialization: formData.specialization,
        years_of_experience: Number(formData.years_of_experience),
        bio: formData.bio,
      };
    }

    if (role === "HOSPITAL") {
      endpoint = "hospitals/register/";

      payload = {
        username: formData.username,
        password: formData.password,
        name: formData.name,
        registration_number: formData.registration_number,
        email: formData.email,
        phone_number: formData.phone_number,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        description: formData.description,
      };
    }

    try {
      const response = await api.post(endpoint, payload);

      if (role === "DOCTOR") {
        setSuccess(
          "Doctor registration submitted! Your medical profile is pending verification."
        );
      } else if (role === "HOSPITAL") {
        setSuccess(
          "Hospital registration submitted! Your hospital is pending platform approval."
        );
      } else {
        setSuccess("Patient account created successfully!");
      }

      setFormData(initialData);

      console.log("Registration successful:", response.data);

      setTimeout(() => {
        navigate("/login");
      }, 2500);
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const messages = Object.entries(data).map(([field, value]) => {
          const message = Array.isArray(value)
            ? value.join(" ")
            : typeof value === "object"
              ? JSON.stringify(value)
              : String(value);

          return `${field}: ${message}`;
        });

        setError(
          messages.length
            ? messages.join(" | ")
            : "Registration failed. Please try again."
        );
      } else {
        setError("Unable to connect to the server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  const renderInput = (
    name,
    label,
    placeholder,
    type = "text",
    required = true
  ) => (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        className={inputClass}
        type={type}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        min={type === "number" ? "0" : undefined}
      />
    </div>
  );

  const renderTextarea = (name, label, placeholder) => (
    <div className="md:col-span-2">
      <label className={labelClass}>{label}</label>
      <textarea
        className={inputClass}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        placeholder={placeholder}
        rows="3"
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8 text-center">
          <Link to="/" className="text-4xl font-extrabold text-blue-700">
            InCare<span className="text-slate-900">.</span>
          </Link>

          <h1 className="mt-5 text-3xl font-bold text-slate-900">
            Create Your Account
          </h1>

          <p className="mt-2 text-slate-500">
            Join InCare for connected and secure healthcare access.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-lg sm:p-9">

          <h2 className="mb-4 text-lg font-bold text-slate-800">
            Select Account Type
          </h2>

          <div className="grid grid-cols-3 gap-3">
            {[
              { value: "PATIENT", label: "Patient", icon: "👤" },
              { value: "DOCTOR", label: "Doctor", icon: "🩺" },
              { value: "HOSPITAL", label: "Hospital", icon: "🏥" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => handleRoleChange(item.value)}
                className={`rounded-xl border p-4 text-center transition ${
                  role === item.value
                    ? "border-blue-700 bg-blue-50 text-blue-700"
                    : "border-slate-200 text-slate-600 hover:border-blue-300"
                }`}
              >
                <span className="block text-2xl">{item.icon}</span>
                <span className="mt-2 block text-sm font-semibold">
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {role === "PATIENT"
                  ? "Patient Details"
                  : role === "DOCTOR"
                    ? "Doctor Details"
                    : "Hospital Details"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the information below to register.
              </p>
            </div>

            {role === "HOSPITAL" ? (
              <div className="grid gap-5 md:grid-cols-2">

                {renderInput("name", "Hospital Name", "Enter hospital name")}

                {renderInput(
                  "registration_number",
                  "Hospital Registration Number",
                  "Enter registration number"
                )}

                {renderInput("email", "Hospital Email", "Enter email", "email")}

                {renderInput(
                  "phone_number",
                  "Phone Number",
                  "Enter phone number",
                  "tel"
                )}

                {renderInput("city", "City", "Enter city")}

                {renderInput("state", "State", "Enter state")}

                {renderInput("pincode", "PIN Code", "Enter PIN code")}

                {renderInput(
                  "username",
                  "Admin Username",
                  "Create administrator username"
                )}

                <div className="md:col-span-2">
                  <label className={labelClass}>Hospital Address</label>
                  <textarea
                    className={inputClass}
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter complete hospital address"
                    rows="2"
                    required
                  />
                </div>

                {renderTextarea(
                  "description",
                  "Hospital Description",
                  "Tell us about your hospital (optional)"
                )}

                <div className="md:col-span-2">
                  {renderInput(
                    "password",
                    "Administrator Password",
                    "Create a password (minimum 8 characters)",
                    "password"
                  )}
                </div>

              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">

                {renderInput("first_name", "First Name", "Enter first name")}

                {renderInput("last_name", "Last Name", "Enter last name")}

                {renderInput("username", "Username", "Create username")}

                {renderInput("email", "Email Address", "Enter email", "email")}

                <div className="md:col-span-2">
                  {renderInput(
                    "password",
                    "Password",
                    "Create a password (minimum 8 characters)",
                    "password"
                  )}
                </div>

                {role === "DOCTOR" && (
                  <>
                    {renderInput(
                      "phone_number",
                      "Phone Number",
                      "Enter phone number",
                      "tel"
                    )}

                    {renderInput(
                      "medical_registration_number",
                      "Medical Registration Number",
                      "Enter medical registration number"
                    )}

                    {renderInput(
                      "qualification",
                      "Qualification",
                      "Example: MBBS, MD"
                    )}

                    {renderInput(
                      "specialization",
                      "Specialization",
                      "Example: Cardiologist"
                    )}

                    {renderInput(
                      "years_of_experience",
                      "Years of Experience",
                      "Enter years of experience",
                      "number"
                    )}

                    {renderTextarea(
                      "bio",
                      "Professional Bio",
                      "Briefly describe your professional experience (optional)"
                    )}
                  </>
                )}

              </div>
            )}

            {error && (
              <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
                {success}
                <p className="mt-1">
                  Redirecting you to login...
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || Boolean(success)}
              className="w-full rounded-lg bg-blue-700 py-3.5 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <div className="mt-7 border-t border-slate-200 pt-6 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-blue-700 hover:underline"
              >
                Login
              </Link>
            </p>
          </div>

        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          InCare — Connected Healthcare Management Platform
        </p>

      </div>
    </div>
  );
}

export default Register;
