"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../AdminDashboard/authservice/api";
import {
  FaUserCog,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
  FaTimesCircle,  
} from "react-icons/fa";
import { Stethoscope } from "lucide-react";

/* ================= PERMISSION PRIORITY ================= */
const PERMISSION_PRIORITY = [
  "DASHBOARD_VIEW",
  "APPOINTMENT_VIEW",
  "PATIENT_VIEW",
  "POS_VIEW",
  "SALE_VIEW",
  "TEST_VIEW",
  "PRODUCT_VIEW",
  "PURCHASE_VIEW",
  "SUPPLIER_VIEW",
  "EXPENSE_VIEW",
  "REPORT_VIEW",
  "DOCTOR_VIEW",
  "ROLE_VIEW",
  "ACTIVITY_VIEW",
];

const PERMISSION_ROUTES = {
  DASHBOARD_VIEW: "/AdminDashboard",
  POS_VIEW: "/AdminDashboard/pos",
  APPOINTMENT_VIEW: "/AdminDashboard/appointments",
  PATIENT_VIEW: "/AdminDashboard/patients",
  DOCTOR_VIEW: "/AdminDashboard/doctors",
  PRODUCT_VIEW: "/AdminDashboard/products",
  PURCHASE_VIEW: "/AdminDashboard/purchases",
  SUPPLIER_VIEW: "/AdminDashboard/suppliers",
  SALE_VIEW: "/AdminDashboard/sales",
  TEST_VIEW: "/AdminDashboard/tests",
  EXPENSE_VIEW: "/AdminDashboard/expenses",
  REPORT_VIEW: "/AdminDashboard/reports",
  ROLE_VIEW: "/AdminDashboard/roles",
  ACTIVITY_VIEW: "/AdminDashboard/activity",
};

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);

  const emailPattern =
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  /* ================= LOGIN ================= */
  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;

    const { email, password, role } = form;

    if (!emailPattern.test(email.trim())) {
      setMessage("Please enter a valid email address");
      setShowErrorModal(true);
      return;
    }

    if (password.trim().length < 8) {
      setMessage("Password must be at least 8 characters");
      setShowErrorModal(true);
      return;
    }

    if (!role) {
      setMessage("Please select a role");
      setShowErrorModal(true);
      return;
    }

    setLoading(true);

    try {
      const response = await apiRequest("/user-management/login", {
        method: "POST",
        data: {
          email,
          password,
          role, // ✅ sent for validation only
        },
      });

      const { token, user } = response?.data || {};
      if (!token || !user) throw new Error("Invalid login response");

      /* ===== CLEAR OLD AUTH ===== */
      localStorage.clear();

      /* ===== SAVE AUTH (BACKEND IS SOURCE OF TRUTH) ===== */
      localStorage.setItem("authToken", token);
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("role", user.role); // ✅ backend role
      localStorage.setItem(
        "permissions",
        JSON.stringify(user.permissions || [])
      );

      window.dispatchEvent(new Event("storage"));
      setShowSuccess(true);

      /* ===== SAFE REDIRECT ===== */
      const permissions = user.permissions || [];
      let redirectTo = "/AdminDashboard";

      for (const perm of PERMISSION_PRIORITY) {
        if (permissions.includes(perm) && PERMISSION_ROUTES[perm]) {
          redirectTo = PERMISSION_ROUTES[perm];
          break;
        }
      }

      setTimeout(() => {
        router.replace(redirectTo);
      }, 1000);
    } catch (err) {
      setMessage(err?.response?.data?.message || "Login failed");
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      {/* SUCCESS MODAL */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl text-center">
            <FaCheckCircle className="text-green-600 text-5xl mx-auto mb-3" />
            <h2 className="text-xl font-bold text-green-700">
              Login Successful
            </h2>
            <p className="text-gray-600 mt-2">Redirecting...</p>
          </div>
        </div>
      )}

      {/* ERROR MODAL */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl text-center">
            <FaTimesCircle className="text-red-600 text-5xl mx-auto mb-3" />
            <h2 className="text-xl font-bold text-red-700">Login Failed</h2>
            <p className="text-gray-600 mt-2">{message}</p>
            <button
              onClick={() => setShowErrorModal(false)}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* LOGIN FORM */}
      <div className="bg-white w-full max-w-sm p-6 rounded-xl shadow-lg space-y-6">
        <div className="flex justify-center text-4xl text-blue-700">
         <Stethoscope/> <FaUserCog />
        </div>

        <h2 className="text-2xl font-bold text-center">MediPOS Login</h2>

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Email */}
          <div className="relative">
            <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              placeholder="Email"
              className="w-full border px-10 py-3 rounded-lg"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </div>

          {/* Password */}
          <div className="relative">
            <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full border px-10 py-3 rounded-lg"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          {/* ROLE */}
          <select
            className="w-full border px-4 py-3 rounded-lg"
            value={form.role}
            onChange={(e) =>
              setForm({ ...form, role: e.target.value })
            }
          >
            <option value="">Select Role</option>
            <option value="ADMIN">Admin</option>
            <option value="RECEPTION">Receptionist</option>
            <option value="DOCTOR">Doctor</option>
            <option value="PHARMACY">Pharmacy</option>
            <option value="LAB">Lab Technician</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-700 text-white py-3 rounded-lg"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
