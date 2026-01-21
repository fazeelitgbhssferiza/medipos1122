"use client";

import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import { apiRequest } from "../../authservice/api";

// import FilterBar from "../report/FilterBar1";
import SummaryCards from "../report/SummaryCards";
import RevenueBreakdown from "../report/RevenueBreakdown";
import ExpensesCategoryChart from "../report/ExpensesCategoryChart";
import PeriodSummary from "../report/PeriodSummary";

const ReportsPage = () => {
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split("T")[0]);

  const [revenueData, setRevenueData] = useState([]);
  const [expenseData, setExpenseData] = useState([]);

  // ---- FETCH DATA BASED ON DATE RANGE ----
  useEffect(() => {
    const fetchData = async () => {
      try {
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59);

        // ---- Revenue ----
        const salesRes = await apiRequest("/sales");
        const salesDataRaw = Array.isArray(salesRes?.data)
          ? salesRes.data
          : salesRes?.data?.data || [];
        const revenueFiltered = salesDataRaw
          .filter((r) => new Date(r.date) >= start && new Date(r.date) <= end)
          .map((r) => ({ date: r.date, amount: Number(r.paidAmount || 0) }));

        const apptRes = await apiRequest("/appointments");
        const apptDataRaw = Array.isArray(apptRes?.data)
          ? apptRes.data
          : apptRes?.data?.data || [];
        const apptFiltered = apptDataRaw
          .filter((a) => new Date(a.date) >= start && new Date(a.date) <= end)
          .map((a) => ({ date: a.date, amount: Number(a.paidfee || 0) }));

        const testRes = await apiRequest("/tests");
        const testDataRaw = Array.isArray(testRes?.data)
          ? testRes.data
          : testRes?.data?.data || [];
        const testFiltered = testDataRaw
          .filter((t) => new Date(t.date) >= start && new Date(t.date) <= end)
          .map((t) => ({ date: t.date, amount: Number(t.totalfee || 0) }));

        setRevenueData([...revenueFiltered, ...apptFiltered, ...testFiltered]);

        // ---- Expenses ----
        const expensesRes = await apiRequest("/expenses");
        const expensesRaw = Array.isArray(expensesRes?.data)
          ? expensesRes.data
          : expensesRes?.data?.data || [];
        const expensesFiltered = expensesRaw
          .filter((e) => new Date(e.date) >= start && new Date(e.date) <= end)
          .map((e) => ({
            date: e.date,
            expense: Number(e.totalamount || 0),
            investment: Number(e.investment || 0),
          }));
        setExpenseData(expensesFiltered);
      } catch (err) {
        console.error("Failed to fetch report data:", err);
      }
    };

    fetchData();
  }, [startDate, endDate]);

  // ---- EXPORT FUNCTION ----
  const handleExport = async () => {
    const XLSX = await import("xlsx");

    const formatExcelDate = (d) => new Date(d).toLocaleDateString("en-GB");

    // ---- GROUP BY DATE ----
    const dailyMap = {};

    revenueData.forEach((r) => {
      const date = formatExcelDate(r.date);
      if (!dailyMap[date]) dailyMap[date] = { revenue: 0, expense: 0, investment: 0 };
      dailyMap[date].revenue += r.amount;
    });

    expenseData.forEach((e) => {
      const date = formatExcelDate(e.date);
      if (!dailyMap[date]) dailyMap[date] = { revenue: 0, expense: 0, investment: 0 };
      dailyMap[date].expense += e.expense;
      dailyMap[date].investment += e.investment;
    });

    let sr = 1;
    let totalRevenue = 0;
    let totalExpense = 0;
    let totalInvestment = 0;

    const rows = Object.keys(dailyMap)
      .sort((a, b) => new Date(a) - new Date(b))
      .map((date) => {
        const d = dailyMap[date];
        const grossExpense = d.expense - d.investment;
        const profit = d.revenue - grossExpense;
        const margin = d.revenue ? ((profit / d.revenue) * 100).toFixed(2) + "%" : "0%";

        totalRevenue += d.revenue;
        totalExpense += d.expense;
        totalInvestment += d.investment;

        return [
          sr++,
          date,
          d.revenue.toFixed(2),
          d.expense.toFixed(2),
          d.investment.toFixed(2),
          profit.toFixed(2),
          margin,
        ];
      });

    const grossTotalExpense = totalExpense - totalInvestment;
    const totalProfit = totalRevenue - grossTotalExpense;
    const totalMargin = totalRevenue ? ((totalProfit / totalRevenue) * 100).toFixed(2) + "%" : "0%";

    const sheetData = [
      ["MediPOS Monthly Expense Report"], // Large Bold Heading
      [`(${formatExcelDate(startDate)} to ${formatExcelDate(endDate)})`], // Date Range
      [],
      ["Sr. No", "Date", "Revenue", "Expense", "Investment", "Profit", "Profit Margin"], // Column Headers
      ...rows,
      ["Gross Total", "", totalRevenue.toFixed(2), totalExpense.toFixed(2), totalInvestment.toFixed(2), totalProfit.toFixed(2), totalMargin],
    ];

    const sheet = XLSX.utils.aoa_to_sheet(sheetData);
    const range = XLSX.utils.decode_range(sheet["!ref"]);

    sheet["!cols"] = Array(7).fill({ wch: 20 });
    sheet["!pageSetup"] = { orientation: "landscape" };

    // Merge top heading
    sheet["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 6 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 6 } },
    ];

    // Apply style: bold heading, center all cells, border all cells
    for (let R = 0; R <= range.e.r; R++) {
      for (let C = 0; C <= range.e.c; C++) {
        const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
        const cell = sheet[cellAddress];
        if (!cell) continue;

        cell.s = {
          alignment: { horizontal: "center", vertical: "center" },
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" },
          },
        };

        if (R === 0) cell.s.font = { bold: true, sz: 18 };
        if (R === 1) cell.s.font = { bold: true, sz: 12 };
        if (R === 3) cell.s.font = { bold: true };
        if (R === range.e.r) cell.s.font = { bold: true };
      }
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, "Monthly Report");

    XLSX.writeFile(
      wb,
      `MediPOS_Monthly_Expense_Report_${startDate}_to_${endDate}.xlsx`
    );
  };

  return (
    <main className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 py-6 ">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-slate-600 mt-1">Financial insights and performance metrics</p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border rounded px-2 py-1"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border rounded px-2 py-1"
          />
          <button
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium text-white shadow h-9 px-4 py-2 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700"
          >
            Export Report
          </button>
        </div>
      </div>

      {/* <FilterBar /> */}
      <SummaryCards class="py-4" />
      <RevenueBreakdown />
      <ExpensesCategoryChart data={expenseData} />
      <PeriodSummary />
    </main>
  );
};

export default ReportsPage;
