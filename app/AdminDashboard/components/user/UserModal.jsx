"use client";

import React, { useState, useEffect } from "react";
import { apiRequest } from "./../../authservice/api";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const UserModal = ({ isOpen, onClose, userData, onSuccess }) => {
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    employeeId: "",
    role: "USER",
    department: "",
    status: "Active",
    ipRestrictions: "",
    requirePasswordChange: false,
    twoFactorAuth: false,
  });

  const [formErrors, setFormErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /* ---------------- Handle Change ---------------- */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  /* ---------------- Auto-fill form for edit ---------------- */
  useEffect(() => {
    if (userData) {
      setFormData({
        name: userData.name || "",
        email: userData.email || "",
        password: "",
        confirmPassword: "",
        phone: userData.phone || "",
        employeeId: userData.employeeId || "",
        role: userData.role || "USER",
        department: userData.department || "",
        status: userData.status || "Active",
        ipRestrictions:
          userData.securitySettings?.ipRestrictions?.join(", ") || "",
        requirePasswordChange:
          userData.securitySettings?.requirePasswordChange || false,
        twoFactorAuth: userData.securitySettings?.twoFactorAuth || false,
      });
    } else {
      const randomNum = Math.floor(100 + Math.random() * 900);
      setFormData((prev) => ({ ...prev, employeeId: `EMP-${randomNum}` }));
    }
  }, [userData, isOpen]);

  /* ---------------- Handle Submit ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = {};
    if (!formData.name) errors.name = "Name is required.";
    if (!formData.email) errors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      errors.email = "Email is invalid.";

    if (!userData) {
      if (!formData.password) errors.password = "Password is required.";
      if (formData.password !== formData.confirmPassword)
        errors.confirmPassword = "Passwords do not match.";
    }

    if (!formData.phone) errors.phone = "Phone is required.";
    if (!formData.employeeId) errors.employeeId = "Employee ID is required.";
    if (!formData.role) errors.role = "Role is required.";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      employeeId: formData.employeeId,
      role: formData.role,
      department: formData.department,
      status: formData.status,
      ...(formData.password && { password: formData.password }),
      securitySettings: {
        requirePasswordChange: formData.requirePasswordChange,
        twoFactorAuth: formData.twoFactorAuth,
        ipRestrictions: formData.ipRestrictions
          ? formData.ipRestrictions.split(",").map((ip) => ip.trim())
          : [],
      },
    };

    try {
      let response;
      if (userData) {
        response = await apiRequest(`/user-management/updateUser/${userData._id}`, {
          method: "PUT",
          data: payload,
          successMessage: "User updated successfully!",
        });
      } else {
        response = await apiRequest("/user-management/createUser", {
          method: "POST",
          data: payload,
          successMessage: "User created successfully!",
        });
      }

      if (response) {
        setShowSuccess(true);
        onSuccess?.();
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || "Something went wrong!");
      setShowError(true);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white p-6 rounded-t-2xl flex justify-between items-center">
          <h2 className="text-2xl font-bold">
            {userData ? "Update User" : "Add User"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form className="p-6 space-y-6" onSubmit={handleSubmit}>
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={handleChange}
                  className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
                {formErrors.name && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Email *</label>
                <input
                  type="email"
                  name="email"
                  placeholder="user@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
                {formErrors.email && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
                )}
              </div>

              {/* Password */}
              <div className="relative space-y-1">
                <label className="text-sm font-medium text-slate-700">Password *</label>
                <div className="relative space-y-1">
                  <input
                    type={showPass ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    placeholder="Password"
                    onChange={handleChange}
                    className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                  <span
                    className="absolute right-3 top-3 text-gray-600 text-xl cursor-pointer"
                    onClick={() => setShowPass(!showPass)}
                  >
                    {showPass ? <FaEyeSlash /> : <FaEye />}
                  </span>
                  {formErrors.password && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.password}</p>
                  )}
                </div>
              </div>
              {/* Confirm Password */}
              <div className="relative space-y-1">
                <label className="text-sm font-medium text-slate-700">Confirm Password *</label>
                <div className="relative space-y-1">
                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  placeholder="Confirm Password"
                  onChange={handleChange}
                  className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
                <span
                  className="absolute right-3 top-3 text-gray-600 text-xl cursor-pointer"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? <FaEyeSlash /> : <FaEye />}
                </span>
                {formErrors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.confirmPassword}</p>
                )}
              </div>
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
                {formErrors.phone && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>
                )}
              </div>

              {/* Employee ID */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Employee ID *</label>
                <input
                  type="text"
                  name="employeeId"
                  placeholder="EMP-001"
                  value={formData.employeeId}
                  onChange={handleChange}
                  className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
                {formErrors.employeeId && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.employeeId}</p>
                )}
              </div>
            </div>
          </div>

          {/* Role & Access */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Role & Access</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">User Role *</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
                >
                  <option value="">Select Role</option>
                  <option value="ADMIN">Admin</option>
                  <option value="DOCTOR">Doctor</option>
                  <option value="PHARMACY">Pharmacist</option>
                  <option value="RECEPTION">Receptionist</option>
                  <option value="LAB">Lab Technician</option>
                  <option value="USER">User</option>

                </select>
                {formErrors.role && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.role}</p>
                )}
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Department *</label>
                <input
                  type="text"
                  name="department"
                  placeholder="e.g., Administration"
                  value={formData.department}
                  onChange={handleChange}
                  className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Account Status *</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            </div>
          </div>

          {/* Security Settings */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Security Settings</h3>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                name="requirePasswordChange"
                checked={formData.requirePasswordChange}
                onChange={handleChange}
                className="w-4 h-4 text-indigo-600 rounded"
              />
              <span className="text-sm text-slate-700">Require password change on next login</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                name="twoFactorAuth"
                checked={formData.twoFactorAuth}
                onChange={handleChange}
                className="w-4 h-4 text-indigo-600 rounded"
              />
              <span className="text-sm text-slate-700">Enable Two-Factor Authentication (2FA)</span>
            </label>
            <div className="space-y-2 mt-2">
              <label className="text-sm font-medium text-slate-700">IP Restrictions (comma-separated)</label>
              <input
                type="text"
                name="ipRestrictions"
                placeholder="e.g., 192.168.1.1, 10.0.0.1"
                value={formData.ipRestrictions}
                onChange={handleChange}
                className="flex h-9 w-full rounded-md border border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium border border-gray-300 bg-white shadow-sm hover:bg-gray-100 h-9 px-4 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium text-white shadow h-9 px-4 py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700"
            >
              {userData ? "Update User" : "Create User"}
            </button>
          </div>
        </form>

        {/* Success Modal */}
        {showSuccess && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-[10000]">
            <div className="bg-white p-6 rounded-xl max-w-sm text-center shadow-xl">
              <h3 className="text-lg font-bold mb-2">Success!</h3>
              <p>User has been {userData ? "updated" : "created"} successfully.</p>
              <button
                onClick={() => {
                  setShowSuccess(false);
                  onClose();
                }}
                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                OK
              </button>
            </div>
          </div>
        )}

        {/* Error Modal */}
        {showError && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-[10000]">
            <div className="bg-white p-6 rounded-xl max-w-sm text-center shadow-xl">
              <h3 className="text-lg font-bold mb-2 text-red-600">Error!</h3>
              <p>{errorMessage}</p>
              <button
                onClick={() => setShowError(false)}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserModal;
