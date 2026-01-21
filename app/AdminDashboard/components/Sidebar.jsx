"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  CalendarCheck,
  Users,
  Stethoscope,
  Package,
  PackagePlus,
  Receipt,
  FlaskConical,
  Wallet,
  BarChart3,
  UserCog,
  ShieldCheck,
  History,
  Layers,
  LogOut,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "./../authservice/api";

export default function Sidebar({ isOpen, toggleSidebar }) {
  const pathname = usePathname();
  const router = useRouter();

  const [role, setRole] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD ROLE & PERMISSIONS ================= */
  useEffect(() => {
    const loadPermissions = async () => {
      try {
        const storedRole = localStorage.getItem("role");

        if (!storedRole) {
          router.replace("/auth/login");
          return;
        }

        setRole(storedRole);

        // ADMIN = full access
        if (storedRole === "ADMIN") {
          setPermissions(["*"]);
          setLoading(false);
          return;
        }

        // 🔥 FETCH ROLES FROM API
        const res = await apiRequest("/roles", "GET");

        const matchedRole = res?.find(
          (r) => r.role === storedRole && r.status === "ACTIVE"
        );

        setPermissions(matchedRole?.permissions || []);
      } catch (err) {
        console.error("Permission load error:", err);
        setPermissions([]);
      } finally {
        setLoading(false);
      }
    };

    loadPermissions();
  }, [router]);

  /* ================= SAFE PERMISSION CHECK ================= */
  const hasPermission = (permission) => {
    if (permissions.includes("*")) return true;
    return permissions.includes(permission);
  };

  const handleLogout = () => {
    localStorage.clear();
    router.replace("/auth/login");
  };

  /* ================= SIDEBAR LINKS ================= */
  const links = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/AdminDashboard", permission: "DASHBOARD_VIEW" },
    { name: "POS", icon: ShoppingCart, path: "/AdminDashboard/pos", permission: "POS_VIEW" },
    { name: "Appointments", icon: CalendarCheck, path: "/AdminDashboard/appointments", permission: "APPOINTMENT_VIEW" },
    { name: "Patients", icon: Users, path: "/AdminDashboard/patients", permission: "PATIENT_VIEW" },
    { name: "Doctors", icon: Stethoscope, path: "/AdminDashboard/doctors", permission: "DOCTOR_VIEW" },
    { name: "Products", icon: Package, path: "/AdminDashboard/products", permission: "PRODUCT_VIEW" },
    { name: "Purchases", icon: PackagePlus, path: "/AdminDashboard/purchases", permission: "PURCHASE_VIEW" },
    { name: "Suppliers", icon: Layers, path: "/AdminDashboard/suppliers", permission: "SUPPLIER_VIEW" },
    { name: "Sales", icon: Receipt, path: "/AdminDashboard/sales", permission: "SALE_VIEW" },
    { name: "Tests", icon: FlaskConical, path: "/AdminDashboard/tests", permission: "TEST_VIEW" },
    { name: "Expenses", icon: Wallet, path: "/AdminDashboard/expenses", permission: "EXPENSE_VIEW" },
    { name: "Reports", icon: BarChart3, path: "/AdminDashboard/reports", permission: "REPORT_VIEW" },
    { name: "Users", icon: UserCog, path: "/AdminDashboard/users", permission: "USER_VIEW" },
    { name: "Roles", icon: ShieldCheck, path: "/AdminDashboard/roles", permission: "ROLE_VIEW" },    
  ];

  const allowedLinks = useMemo(
    () => links.filter((l) => hasPermission(l.permission)),
    [permissions]
  );

  /* ================= LOADING STATE ================= */
  if (loading) {
    return (
      <div className="fixed left-0 top-0 h-full w-60 bg-white border-r flex items-center justify-center text-gray-400">
        Loading...
      </div>
    );
  }

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/30 z-40 md:hidden ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={toggleSidebar}
      />

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-60 bg-white border-r z-50 transform transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="flex flex-col h-full relative">
          {/* Close */}
          <button
            className="absolute top-5 right-3 md:hidden p-1.5 rounded-md text-teal-600 hover:bg-gray-200"
            onClick={toggleSidebar}
          >
            <X size={18} />
          </button>

          {/* Header */}
          <div className="flex items-center gap-2.5 px-4 py-4 border-b">
            <div className="p-1.5 bg-teal-600 rounded-xl">
              <Stethoscope size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">MediPOS</h2>
              <p className="text-xs text-slate-500">{role}</p>
            </div>
          </div>

          {/* Menu */}
          <nav className="flex-1 overflow-y-auto py-2 text-sm font-medium">
            {allowedLinks.length === 0 && (
              <p className="text-center text-xs text-gray-400 mt-4">
                No modules assigned
              </p>
            )}

            {allowedLinks.map((link, i) => {
              const Icon = link.icon;
              const active = pathname === link.path;

              return (
                <Link
                  key={i}
                  href={link.path}
                  onClick={toggleSidebar}
                  className={`flex items-center gap-2.5 px-3 py-2 mx-2 my-1 rounded-md transition ${
                    active
                      ? "bg-teal-600 text-white"
                      : "text-slate-600 hover:bg-gray-100 hover:text-teal-600"
                  }`}
                >
                  <Icon size={18} />
                  {link.name}
                </Link>
              );
            })}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 px-3 py-2 mx-2 my-2 rounded-md text-red-600 hover:bg-red-100"
            >
              <LogOut size={18} />
              Logout
            </button>
          </nav>
        </div>
      </div>
    </>
  );
}
