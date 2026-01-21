"use client";

import React, { useState, useEffect } from "react";
import { LucidePlus } from "lucide-react";
import { apiRequest } from "./../../authservice/api";

import RoleCard from "../roles/RoleCard";
import AddRoleModal from "../roles/AddRoleModal";
import PermissionsModal from "../roles/PermissionModal";

const RolesPage = () => {
  const [roles, setRoles] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // ================= FETCH ALL ROLES =================
  const fetchRoles = async () => {
    try {
      setLoading(true);

      const res = await apiRequest("/roles", {
        method: "GET",
      });

      console.log("✅ Roles API Response:", res);

      // Normalize response safely
      const rolesData =
        res?.data?.roles ||
        res?.roles ||
        res?.data ||
        res ||
        [];

      setRoles(Array.isArray(rolesData) ? rolesData : []);
    } catch (error) {
      console.error("❌ Failed to fetch roles:", error.message);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  // ================= ADD / UPDATE ROLE =================
  const handleSaveRole = (role) => {
    setRoles((prev) => {
      if (role?._id) {
        return prev.map((r) =>
          r._id === role._id ? { ...r, ...role } : r
        );
      }
      return [...prev, role];
    });

    setShowAddModal(false);
  };

  // Open Add Role Modal
  const handleAddRole = () => {
    setSelectedRole(null);
    setShowAddModal(true);
  };

  // Open Edit Role Modal
  const handleEditRole = (role) => {
    setSelectedRole(role);
    setShowAddModal(true);
  };

  // Open Permissions Modal
  const handlePermissions = (role) => {
    setSelectedRole(role);
    setShowPermissionsModal(true);
  };

  // Save Permissions (local update only)
  const handleSavePermissions = (roleId, updatedPermissions) => {
    setRoles((prev) =>
      prev.map((role) =>
        role._id === roleId
          ? { ...role, permissions: updatedPermissions }
          : role
      )
    );

    setShowPermissionsModal(false);
  };

  return (
    <main className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            User Roles & Permissions
          </h1>
          <p className="text-slate-600 mt-1">
            Configure roles and access control
          </p>
        </div>

        <button
          onClick={handleAddRole}
          className="inline-flex items-center gap-2 h-9 px-4 rounded-md text-sm font-medium
          bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700
          text-white shadow-lg shadow-teal-500/30"
        >
          <LucidePlus className="w-5 h-5" />
          Create Role
        </button>
      </div>

      {/* Roles Grid */}
      {loading ? (
        <p className="text-center text-slate-500">Loading roles...</p>
      ) : roles.length === 0 ? (
        <p className="text-center text-slate-500">No roles available.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map((role) => (
            <RoleCard
              key={role._id}
              role={role}
              onEdit={handleEditRole}
              onPermissions={handlePermissions}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Role Modal */}
      {showAddModal && (
        <AddRoleModal
          open={showAddModal}
          onClose={() => setShowAddModal(false)}
          onSave={handleSaveRole}
          role={selectedRole}
        />
      )}

      {/* Permissions Modal */}
      {showPermissionsModal && selectedRole && (
        <PermissionsModal
          role={selectedRole}
          open={showPermissionsModal}
          onClose={() => setShowPermissionsModal(false)}
          onSave={handleSavePermissions}
        />
      )}
    </main>
  );
};

export default RolesPage;
