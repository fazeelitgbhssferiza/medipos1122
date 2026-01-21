"use client";

import React, { useState, useEffect } from "react";
import { apiRequest } from "./../../authservice/api";
import UserStatsCard from "../user/UserStatesCard";
import SearchAndFilter from "../user/SearchAndFilter";
import UserTable from "../user/UserTable";
import UserModal from "../user/UserModal";
import {
  LucideUserCog,
  LucideLockOpen,
  LucideLock,
  LucideShield,
  Plus,
} from "lucide-react";

const UserManagementPage = () => {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [users, setUsers] = useState([]); // must always be an array
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // Fetch Users from API
  // =========================
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await apiRequest("/user-management", "GET");

      /*
        Your API might return:
        1) [ ...users ]
        2) { users: [ ...users ] }
        3) { data: [ ...users ] }

        This logic safely extracts the array.
      */
      const userArray =
        Array.isArray(res)
          ? res
          : Array.isArray(res?.users)
          ? res.users
          : Array.isArray(res?.data)
          ? res.data
          : [];

      setUsers(userArray);
    } catch (err) {
      console.error("❌ Failed to fetch users:", err);
      setError("Failed to load users");
      setUsers([]); // prevent .filter crash
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // =========================
  // Filter users
  // =========================
  const filteredUsers = Array.isArray(users)
    ? users.filter((user) => {
        const matchesSearch =
          user?.name?.toLowerCase().includes(search.toLowerCase()) ||
          user?.email?.toLowerCase().includes(search.toLowerCase());

        const matchesRole = roleFilter === "All" || user.role === roleFilter;

        return matchesSearch && matchesRole;
      })
    : [];

  // =========================
  // Edit Handler
  // =========================
  const handleEdit = (user) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  // =========================
  // Submit (Create / Update)
  // =========================
  const handleSubmit = async (e, formData) => {
    e.preventDefault();
    try {
      if (editingUser) {
        // UPDATE USER
        await apiRequest(
          `/user-management/${editingUser._id || editingUser.id}`,
          "PUT",
          formData
        );
      } else {
        // CREATE USER
        await apiRequest("/user-management", "POST", formData);
      }

      await fetchUsers(); // refresh list
      setModalOpen(false);
      setEditingUser(null);
    } catch (err) {
      console.error("❌ Save user error:", err);
      alert("Failed to save user");
    }
  };

  return (
    <main className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
          <p className="text-slate-600 mt-1">
            Manage system users, roles, and permissions
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-purple-500 text-white rounded-md btn-submit inline-flex items-center gap-2 h-9 px-4"
        >
          <Plus className="w-5 h-5" /> Add User
        </button>
      </div>

      {/* Loading & Error */}
      {loading && <p className="text-blue-500">Loading users...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <UserStatsCard
          title="Total Users"
          value={users.length}
          icon={<LucideUserCog className="w-6 h-6 text-white" />}
          bgGradient="bg-gradient-to-br from-indigo-500 to-indigo-600"
          textColor="text-slate-900"
        />
        <UserStatsCard
          title="Active Users"
          value={users.filter((u) => u.status === "Active").length}
          icon={<LucideLockOpen className="w-6 h-6 text-white" />}
          bgGradient="bg-gradient-to-br from-emerald-500 to-emerald-600"
          textColor="text-emerald-600"
        />
        <UserStatsCard
          title="Inactive Users"
          value={users.filter((u) => u.status !== "Active").length}
          icon={<LucideLock className="w-6 h-6 text-white" />}
          bgGradient="bg-gradient-to-br from-red-500 to-red-600"
          textColor="text-red-600"
        />
        <UserStatsCard
          title="Total Roles"
          value={[...new Set(users.map((u) => u.role))].length}
          icon={<LucideShield className="w-6 h-6 text-white" />}
          bgGradient="bg-gradient-to-br from-purple-500 to-purple-600"
          textColor="text-purple-600"
        />
      </div>

      {/* Search & Filter */}
      <SearchAndFilter
        searchValue={search}
        onSearchChange={(e) => setSearch(e.target.value)}
        selectedRole={roleFilter}
        onRoleChange={setRoleFilter}
      />

      {/* Users Table */}
      <UserTable users={filteredUsers} onEdit={handleEdit} />

      {/* Modal */}
      <UserModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingUser(null);
        }}
        onSubmit={(e) => {
          const form = e.target;
          const formData = {
            name: form[0].value,
            email: form[1].value,
            phone: form[2].value,
            employeeId: form[3].value,
            role: form[4].value,
            department: form[5].value,
            status: form[6].value,
            customRole: form[7].value,
            ipRestrictions: form[10].value,
          };
          handleSubmit(e, formData);
        }}
        userData={editingUser}
      />
    </main>
  );
};

export default UserManagementPage;
