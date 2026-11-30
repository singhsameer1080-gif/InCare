
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";

function PlatformAdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get("accounts/platform-admin/users/");
        setUsers(response.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          err.response?.data?.error ||
          "Unable to load users."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      const searchText = search.toLowerCase();

      const matchesSearch = [
        user.username,
        user.full_name,
        user.email,
        user.role,
      ].some((value) =>
        (value || "").toLowerCase().includes(searchText)
      );

      return matchesRole && matchesSearch;
    });
  }, [users, search, roleFilter]);

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  const roleLabel = (role) => {
    return {
      PATIENT: "Patient",
      DOCTOR: "Doctor",
      HOSPITAL_ADMIN: "Hospital Admin",
    }[role] || role;
  };

  return (
    <div className="min-h-screen bg-slate-100">

      <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-3xl font-extrabold text-blue-700">
          InCare<span className="text-slate-900">.</span>
        </h1>

        <div className="flex gap-3">
          <button
            onClick={() => navigate("/platform-admin-dashboard")}
            className="rounded-lg border border-blue-600 px-4 py-2 font-semibold text-blue-700"
          >
            Dashboard
          </button>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">

        <h2 className="text-3xl font-bold text-slate-900">
          User Management
        </h2>

        <p className="mt-2 text-slate-500">
          View registered patients, doctors and hospital administrators.
        </p>

        {error && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-slate-500">Total Users</p>
            <h3 className="mt-2 text-3xl font-bold">{users.length}</h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-slate-500">Patients</p>
            <h3 className="mt-2 text-3xl font-bold text-blue-600">
              {users.filter((u) => u.role === "PATIENT").length}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-slate-500">Doctors</p>
            <h3 className="mt-2 text-3xl font-bold text-green-600">
              {users.filter((u) => u.role === "DOCTOR").length}
            </h3>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-slate-500">Hospital Admins</p>
            <h3 className="mt-2 text-3xl font-bold text-purple-600">
              {users.filter((u) => u.role === "HOSPITAL_ADMIN").length}
            </h3>
          </div>

        </div>

        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">

          <h3 className="text-xl font-bold text-slate-900">
            Registered Users
          </h3>

          <div className="mt-5 flex flex-col gap-4 md:flex-row">

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search username, name or email..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
            />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-3"
            >
              <option value="ALL">All Roles</option>
              <option value="PATIENT">Patients</option>
              <option value="DOCTOR">Doctors</option>
              <option value="HOSPITAL_ADMIN">Hospital Admins</option>
            </select>

          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading users...
            </p>
          ) : filteredUsers.length === 0 ? (
            <p className="py-10 text-center text-slate-500">
              No matching users found.
            </p>
          ) : (
            <div className="mt-6 overflow-x-auto">

              <table className="w-full min-w-[850px] text-left">

                <thead>
                  <tr className="border-b bg-slate-50 text-sm text-slate-600">
                    <th className="p-4">Username</th>
                    <th className="p-4">Full Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Specialization</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b">

                      <td className="p-4 font-semibold text-slate-900">
                        {user.username}
                      </td>

                      <td className="p-4 text-slate-700">
                        {user.full_name || "Not provided"}
                      </td>

                      <td className="p-4 text-slate-700">
                        {user.email || "Not provided"}
                      </td>

                      <td className="p-4">
                        {roleLabel(user.role)}
                      </td>

                      <td className="p-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}>
                          {user.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="p-4 text-slate-700">
                        {user.doctor_specialization || "—"}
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

export default PlatformAdminUsers;
