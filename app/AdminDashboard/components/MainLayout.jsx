"use client";

import { useState, useMemo, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { apiRequest } from "./../authservice/api";

export default function MainLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [role, setRole] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD AUTH ================= */
  useEffect(() => {
    const loadAuth = async () => {
      try {
        const storedRole = localStorage.getItem("role");

        if (!storedRole) {
          router.replace("/auth/login");
          return;
        }

        setRole(storedRole);

        if (storedRole === "ADMIN") {
          setPermissions(["*"]);
          setLoading(false);
          return;
        }

        const roles = await apiRequest("/roles", "GET");
        const matched = roles?.find(
          (r) => r.role === storedRole && r.status === "ACTIVE"
        );

        setPermissions(matched?.permissions || []);
      } catch (err) {
        router.replace("/auth/login");
      } finally {
        setLoading(false);
      }
    };

    loadAuth();
  }, [router]);

  /* ================= ROUTE CONFIG ================= */
  const ROUTES = {
    "/AdminDashboard": {
      title: "Dashboard",
      permission: "DASHBOARD_VIEW",
    },
    "/AdminDashboard/pos": {
      title: "POS",
      permission: "POS_VIEW",
    },
    "/AdminDashboard/appointments": {
      title: "Appointments",
      permission: "APPOINTMENT_VIEW",
    },
    "/AdminDashboard/patients": {
      title: "Patients",
      permission: "PATIENT_VIEW",
    },
    "/AdminDashboard/doctors": {
      title: "Doctors",
      permission: "DOCTOR_VIEW",
    },
    "/AdminDashboard/products": {
      title: "Products",
      permission: "PRODUCT_VIEW",
    },
    "/AdminDashboard/purchases": {
      title: "Purchases",
      permission: "PURCHASE_VIEW",
    },
    "/AdminDashboard/suppliers": {
      title: "Suppliers",
      permission: "SUPPLIER_VIEW",
    },
    "/AdminDashboard/sales": {
      title: "Sales",
      permission: "SALE_VIEW",
    },
    "/AdminDashboard/tests": {
      title: "Tests",
      permission: "TEST_VIEW",
    },
    "/AdminDashboard/expenses": {
      title: "Expenses",
      permission: "EXPENSE_VIEW",
    },
    "/AdminDashboard/reports": {
      title: "Reports",
      permission: "REPORT_VIEW",
    },
    "/AdminDashboard/users": {
      title: "Users",
      permission: "USER_VIEW",
    },
    "/AdminDashboard/roles": {
      title: "Roles",
      permission: "ROLE_VIEW",
    },    
  };

  /* ================= MATCH ROUTE ================= */
  const matchedRoute = useMemo(() => {
    return Object.keys(ROUTES)
      .sort((a, b) => b.length - a.length)
      .find((route) => pathname.startsWith(route));
  }, [pathname]);

  /* ================= PAGE TITLE ================= */
  const pageTitle = useMemo(() => {
    return matchedRoute ? ROUTES[matchedRoute]?.title : "";
  }, [matchedRoute]);

  /* ================= ACCESS CHECK ================= */
  const hasAccess = useMemo(() => {
    if (!matchedRoute) return true;
    if (permissions.includes("*")) return true;

    const required = ROUTES[matchedRoute]?.permission;
    if (!required) return true;

    return permissions.includes(required);
  }, [matchedRoute, permissions]);

  /* ================= BLOCK UNAUTHORIZED ================= */
  useEffect(() => {
    if (!loading && !hasAccess) {
      router.replace("/AdminDashboard");
    }
  }, [loading, hasAccess, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen((p) => !p)}
      />

      <div className="flex-1 flex flex-col">
        {/* ✅ TITLE PASSED HERE */}
        <TopBar
          title={pageTitle}
          toggleSidebar={() => setSidebarOpen((p) => !p)}
        />

        <main className="md:ml-60 flex-1 pt-16 px-4">
          {hasAccess ? children : null}
        </main>
      </div>
    </div>
  );
}
