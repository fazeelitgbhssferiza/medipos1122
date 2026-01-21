"use client";

import React from "react";
import { Shield, Pen, Check, X } from "lucide-react";

const RoleCard = ({ role, onEdit, onPermissions }) => {
  if (!role) return null;

  return (
    <div className="rounded-xl bg-white/80 backdrop-blur shadow-lg hover:shadow-xl transition-all">
      <div className="p-6 border-b border-slate-200 flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600
            hover:from-teal-600 hover:to-teal-700 text-white flex items-center justify-center font-bold"
          >
            <Shield className="w-12 h-6" />
          </div>
          <div>
            <div className="font-semibold text-xl">{role.name}</div>
            {role.description && (
              <p className="text-xs text-slate-500 mt-1">{role.description}</p>
            )}
          </div>
        </div>

        <span
          className={`px-2.5 py-0.5 text-xs font-semibold rounded-md border ${
            role.status === "ACTIVE"
              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
              : "bg-red-100 text-red-800 border-red-200"
          }`}
        >
          {role.status}
        </span>
      </div>

      <div className="p-6 space-y-4">
        {role.permissions && role.permissions.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-slate-700 uppercase mb-2">
              Permissions Summary
            </h4>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {role.permissions.map((perm) => (
                <div key={perm} className="flex items-center gap-1">
                  <Check className="w-3 h-3 text-green-500" />
                  <span className="capitalize text-slate-600">{perm.replace(/_/g, " ")}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => onPermissions(role)}
            className="flex-1 h-8 text-xs rounded-md border bg-purple-600 border-purple-200 text-white hover:bg-purple-500 hover:text-white flex items-center justify-center gap-2"
          >
            Permissions
          </button>

          <button
            onClick={() => onEdit(role)}
            className="h-8 px-3 rounded-md border border-slate-200 hover:bg-slate-100"
          >
            <Pen className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoleCard;
