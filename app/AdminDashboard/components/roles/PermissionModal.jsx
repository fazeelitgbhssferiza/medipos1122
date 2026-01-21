"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Check, X } from "lucide-react";
import { apiRequest } from "../../authservice/api";

/* ================= ALL PERMISSIONS ================= */
const ALL_PERMISSIONS = [
  "DASHBOARD_VIEW",

  "POS_VIEW", "POS_CREATE", "POS_EDIT", "POS_DELETE",

  "APPOINTMENT_VIEW", "APPOINTMENT_CREATE", "APPOINTMENT_EDIT", "APPOINTMENT_DELETE",

  "PATIENT_VIEW", "PATIENT_CREATE", "PATIENT_EDIT", "PATIENT_DELETE",

  "DOCTOR_VIEW", "DOCTOR_CREATE", "DOCTOR_EDIT", "DOCTOR_DELETE",

  "PRODUCT_VIEW", "PRODUCT_CREATE", "PRODUCT_EDIT", "PRODUCT_DELETE",

  "PURCHASE_VIEW", "PURCHASE_CREATE", "PURCHASE_EDIT", "PURCHASE_DELETE",

  "SUPPLIER_VIEW", "SUPPLIER_CREATE", "SUPPLIER_EDIT", "SUPPLIER_DELETE",

  "SALE_VIEW", "SALE_CREATE", "SALE_EDIT", "SALE_DELETE",

  "TEST_VIEW", "TEST_CREATE", "TEST_EDIT", "TEST_DELETE",

  "EXPENSE_VIEW", "EXPENSE_CREATE", "EXPENSE_EDIT", "EXPENSE_DELETE",

  "REPORT_VIEW",

  "ROLE_VIEW", "ROLE_CREATE", "ROLE_EDIT", "ROLE_DELETE",
];

const PermissionsModal = ({ role, open, onClose, onSave }) => {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  /* ================= INIT ================= */
  useEffect(() => {
    if (open && Array.isArray(role?.permissions)) {
      setPermissions([...new Set(role.permissions)]);
    } else if (open) {
      setPermissions([]);
    }
  }, [role, open]);

  /* ================= FILTER ================= */
  const filteredPermissions = useMemo(() => {
    return ALL_PERMISSIONS.filter((perm) =>
      perm.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  /* ================= TOGGLE ================= */
  const togglePermission = (perm) => {
    setPermissions((prev) =>
      prev.includes(perm)
        ? prev.filter((p) => p !== perm)
        : [...prev, perm]
    );
  };

  const selectAll = () => setPermissions([...ALL_PERMISSIONS]);
  const unselectAll = () => setPermissions([]);

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!role?._id) return;

    if (permissions.length === 0) {
      alert("At least one permission is required.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        role: role.name,     // ✅ REQUIRED
        permissions,         // ✅ REQUIRED
      };

      const res = await apiRequest(
        `/roles/updateRole/${role._id}`,
        {
          method: "PUT",
          data: payload,
          includeAuth: true,
        }
      );

      const updatedPermissions =
        res?.data?.permissions ||
        res?.role?.permissions ||
        permissions;

      onSave(role._id, updatedPermissions);
      onClose();
    } catch (error) {
      console.error("❌ Failed to save permissions:", error.message);
      alert("Failed to save permissions.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">

        {/* HEADER */}
        <div className="flex justify-between items-center bg-purple-600 text-white p-5 rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold">Manage Permissions</h2>
            <p className="text-sm text-purple-200">
              Role: {role?.name || "N/A"}
            </p>
          </div>
          <button onClick={onClose}>
            <X />
          </button>
        </div>

        {/* CONTROLS */}
        <div className="p-4 flex gap-2 flex-wrap justify-between border-b">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search permissions..."
            className="border px-3 py-2 rounded w-60"
          />

          <div className="flex gap-2">
            <button
              onClick={selectAll}
              className="bg-green-500 text-white px-3 py-2 rounded"
            >
              Select All
            </button>

            <button
              onClick={unselectAll}
              className="bg-red-500 text-white px-3 py-2 rounded"
            >
              Unselect All
            </button>
          </div>
        </div>

        {/* GRID */}
        <div className="p-6 grid grid-cols-2 gap-3">
          {filteredPermissions.map((perm) => (
            <div
              key={perm}
              onClick={() => togglePermission(perm)}
              className={`cursor-pointer px-3 py-2 rounded border flex items-center gap-2 ${
                permissions.includes(perm)
                  ? "bg-purple-500 text-white"
                  : "bg-slate-100"
              }`}
            >
              {permissions.includes(perm) && <Check size={16} />}
              {perm}
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 p-4 border-t">
          <button onClick={onClose} className="px-4 py-2 border rounded">
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 bg-purple-600 text-white rounded"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PermissionsModal;
