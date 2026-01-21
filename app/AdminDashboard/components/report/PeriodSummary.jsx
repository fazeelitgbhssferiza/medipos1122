"use client";

import React, { useState, useEffect } from "react";
import { apiRequest } from "../../authservice/api";

const PeriodSummary = () => {
  const [summaryItems, setSummaryItems] = useState([
    { label: "Sales Transactions", value: 0 },
    { label: "Appointments", value: 0 },
    { label: "Tests Conducted", value: 0 },
    { label: "Total Expenses", value: 0 },
  ]);

  useEffect(() => {
    const fetchPeriodData = async () => {
      try {
        const today = new Date();
        const startDate = new Date();
        startDate.setDate(today.getDate() - 30);

        // ---------------- SALES ----------------
        const salesRes = await apiRequest("/sales");
        const salesData = Array.isArray(salesRes?.data)
          ? salesRes.data
          : Array.isArray(salesRes?.data?.data)
          ? salesRes.data.data
          : [];
        const salesLast30 = salesData.filter(
          (s) => new Date(s.date) >= startDate
        );

        // ---------------- APPOINTMENTS ----------------
        const apptRes = await apiRequest("/appointments");
        const apptData = Array.isArray(apptRes?.data)
          ? apptRes.data
          : Array.isArray(apptRes?.data?.data)
          ? apptRes.data.data
          : [];
        const apptLast30 = apptData.filter(
          (a) => new Date(a.date) >= startDate
        );

        // ---------------- TESTS ----------------
        const testsRes = await apiRequest("/tests");
        const testsData = Array.isArray(testsRes?.data)
          ? testsRes.data
          : Array.isArray(testsRes?.data?.data)
          ? testsRes.data.data
          : [];
        const testsLast30 = testsData.filter(
          (t) => new Date(t.date) >= startDate
        );

        // ---------------- EXPENSES ----------------
        const expensesRes = await apiRequest("/expenses");
        const expensesData = Array.isArray(expensesRes?.data)
          ? expensesRes.data
          : Array.isArray(expensesRes?.data?.data)
          ? expensesRes.data.data
          : [];
        const expensesLast30 = expensesData.filter(
          (e) => new Date(e.date) >= startDate
        );
        const totalExpenses = expensesLast30.reduce(
          (sum, e) => sum + Number(e.totalamount || 0),
          0
        );

        setSummaryItems([
          { label: "Sales Transactions", value: salesLast30.length },
          { label: "Appointments", value: apptLast30.length },
          { label: "Tests Conducted", value: testsLast30.length },
          { label: "Total Expenses", value: totalExpenses.toFixed(2) },
        ]);
      } catch (error) {
        console.error("Failed to fetch period summary:", error);
      }
    };

    fetchPeriodData();
  }, []);

  return (
    <div className="rounded-xl text-card-foreground border-0 shadow-lg bg-white/80 backdrop-blur">
      <div className="flex flex-col space-y-1.5 p-6">
        <div className="font-semibold leading-none tracking-tight text-lg">
          Period Summary (Last 30 Days)
        </div>
      </div>
      <div className="p-6 pt-0 grid grid-cols-2 md:grid-cols-4 gap-4">
        {summaryItems.map((item) => (
          <div
            key={item.label}
            className="text-center p-4 bg-slate-50 rounded-lg"
          >
            <p className="text-sm text-slate-600 mb-1">{item.label}</p>
            <p className="text-xl font-bold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PeriodSummary;
