
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./api";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("token/", {
        username,
        password,
      });

      localStorage.setItem("access", response.data.access);
      localStorage.setItem("refresh", response.data.refresh);

      const profileResponse = await api.get("accounts/profile/");
      const role = profileResponse.data.role;

      if (role === "PATIENT") {
        navigate("/patient-dashboard");
      } else if (role === "DOCTOR") {
        navigate("/doctor-dashboard");
      } else if (role === "HOSPITAL_ADMIN") {
        navigate("/hospital-dashboard");
      } else if (role === "PLATFORM_ADMIN") {
        navigate("/platform-admin-dashboard");
      } else {
        setError("Unrecognized account role.");
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
      }
    } catch (err) {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");

      setError(
        err.response?.data?.detail ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-blue-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">

        <Link to="/" className="block text-center text-3xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </Link>

        <h2 className="mt-6 text-center text-2xl font-bold text-slate-900">
          Welcome Back
        </h2>

        <p className="mt-2 text-center text-slate-500">
          Login to your InCare account
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block font-medium text-slate-700">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-slate-700">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-700 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-blue-700 hover:underline">
            Create Account
          </Link>
        </div>

        <p className="mt-5 text-center text-sm text-slate-500">
          Secure healthcare access powered by InCare.
        </p>

      </div>
    </div>
  );
}

export default Login;
