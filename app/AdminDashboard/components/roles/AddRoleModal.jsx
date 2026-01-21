"use client";

import React, { useState, useEffect } from "react";
import { Shield, X } from "lucide-react";
import { apiRequest } from "./../../authservice/api";

/* ================= PERMISSIONS ================= */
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

const AddRoleModal = ({ open, onClose, onSave, role }) => {
  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [status, setStatus] = useState("ACTIVE");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /* ================= INIT ================= */
  useEffect(() => {
    if (open && role) {
      setRoleName(role.role || "");
      setDescription(role.description || "");
      setPermissions(role.permissions || []);
      setStatus(role.status || "ACTIVE");
    }

    if (open && !role) {
      setRoleName("");
      setDescription("");
      setPermissions([]);
      setStatus("ACTIVE");
    }
  }, [open, role]);

  if (!open) return null;

  /* ================= TOGGLE ================= */
  const togglePermission = (perm) => {
    setPermissions((prev) =>
      prev.includes(perm)
        ? prev.filter((p) => p !== perm)
        : [...prev, perm]
    );
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!roleName || permissions.length === 0) {
      setErrorMessage("Role and permissions are required.");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const payload = {
        role: roleName.toUpperCase(),   // ✅ FIX
        description,
        permissions,
        status,
      };

      const res = role?._id
        ? await apiRequest(`/roles/updateRole/${role._id}`, {
            method: "PUT",
            data: payload,
            includeAuth: true,
          })
        : await apiRequest("/roles/createRole", {
            method: "POST",
            data: payload,
            includeAuth: true,
          });

      onSave(res?.role || payload);
      onClose();
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message || "Failed to save role"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-3xl shadow-xl">

        {/* HEADER */}
        <div className="flex justify-between items-center p-5 bg-indigo-600 text-white rounded-t-xl">
          <div className="flex items-center gap-2">
            <Shield />
            <h2 className="text-xl font-bold">
              {role ? "Edit Role" : "Create Role"}
            </h2>
          </div>
          <button onClick={onClose}>
            <X />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          <select
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="">Select Role</option>
            <option value="ADMIN">Admin</option>
            <option value="DOCTOR">Doctor</option>
            <option value="PHARMACY">Pharmacist</option>
            <option value="LAB">Lab Technician</option>
            <option value="RECEPTION">Receptionist</option>
          </select>

          <textarea
            rows="3"
            placeholder="Role description"
            className="w-full border px-3 py-2 rounded"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>

          {/* PERMISSIONS */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto border p-3 rounded">
            {ALL_PERMISSIONS.map((perm) => (
              <label key={perm} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={permissions.includes(perm)}
                  onChange={() => togglePermission(perm)}
                />
                {perm}
              </label>
            ))}
          </div>

          {errorMessage && (
            <p className="text-red-600 text-sm">{errorMessage}</p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="border px-4 py-2 rounded"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRoleModal;
