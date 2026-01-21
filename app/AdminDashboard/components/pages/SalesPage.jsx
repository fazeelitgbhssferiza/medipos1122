"use client";

import React, { useEffect, useState } from "react";
import SalesFilters from "../sales/SalesFilters";
import SalesTable from "../sales/SalesTable";
import SalesStates from "../sales/SalesStates";
import { apiRequest } from "../../authservice/api";
import { Printer } from "lucide-react";

const SalesPage = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sales, setSales] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalProfit: 0,
    totalSales: 0,
    avgTransaction: 0,
  });

  useEffect(() => {
    fetchSales();
  }, [search, filter, startDate, endDate]);

  const fetchSales = async () => {
    try {
      const res = await apiRequest("/sales", { method: "GET" });
      if (!res?.success) return;

      let data = res.data;

      // 🔍 Search by invoice / patient / product
      if (search) {
        const q = search.toLowerCase();
        data = data.filter(
          (s) =>
            s.invoiceNumber?.toLowerCase().includes(q) ||
            s._id?.slice(-6).toLowerCase().includes(q) ||
            s.patientName?.toLowerCase().includes(q) ||
            s.products?.some((p) => p.name.toLowerCase().includes(q))
        );
      }

      // 📅 Today filter
      if (filter === "today") {
        const today = new Date().toDateString();
        data = data.filter(
          (s) => new Date(s.createdAt).toDateString() === today
        );
      }

      // 📆 Date range filter
      if (startDate) {
        data = data.filter(
          (s) => new Date(s.createdAt) >= new Date(startDate)
        );
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59);
        data = data.filter((s) => new Date(s.createdAt) <= end);
      }

      // 📊 Calculate profit
      data = data.map((s) => {
        const cost =
          s.products?.reduce(
            (sum, p) => sum + (p.cost || 0) * (p.quantity || 0),
            0
          ) || 0;
        return { ...s, profit: s.totalAmount - cost };
      });

      setSales(data);

      const revenue = data.reduce((s, i) => s + i.totalAmount, 0);
      const profit = data.reduce((s, i) => s + i.profit, 0);

      setStats({
        totalRevenue: revenue,
        totalProfit: profit,
        totalSales: data.length,
        avgTransaction: data.length ? revenue / data.length : 0,
      });
    } catch (error) {
      console.error("Failed to fetch sales", error);
    }
  };

  // 🖨 Print filtered sales
  const handlePrint = () => {
    if (!sales.length) return;

    const title = search
      ? `Invoice Report: ${search}`
      : startDate || endDate
      ? `Sales Report (${startDate || "Start"} to ${endDate || "End"})`
      : `Sales Report (${filter === "today" ? "Today" : "All"})`;

    const win = window.open("", "_blank");
    win.document.write(`
      <html>
      <head>
        <title>${title}</title>
        <style>
          body{font-family:Arial;padding:20px}
          table{width:100%;border-collapse:collapse}
          th,td{border:1px solid #ccc;padding:6px;font-size:12px}
          th{background:#f3f3f3}
        </style>
      </head>
      <body>
        <h2>${title}</h2>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Invoice</th>
              <th>Date</th>
              <th>Patient</th>
              <th>Amount</th>
              <th>Profit</th>
            </tr>
          </thead>
          <tbody>
            ${sales
              .map(
                (s, i) => `<tr>
                <td>${i + 1}</td>
                <td>${s.invoiceNumber || s._id.slice(-6)}</td>
                <td>${new Date(s.createdAt).toLocaleString()}</td>
                <td>${s.patientName || "Walk-in"}</td>
                <td>Rs ${s.totalAmount.toFixed(2)}</td>
                <td>Rs ${s.profit.toFixed(2)}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
        <p>Total Sales: ${stats.totalSales}</p>
        <p>Total Revenue: Rs ${stats.totalRevenue.toFixed(2)}</p>
        <p>Total Profit: Rs ${stats.totalProfit.toFixed(2)}</p>
        <script>
          window.print();
          window.onafterprint = () => window.close();
        </script>
      </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <main className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Sales History</h1>

        <button
          onClick={handlePrint}
          disabled={!sales.length}
          className={`flex gap-2 items-center px-4 py-2 rounded text-white ${
            sales.length ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400"
          }`}
        >
          <Printer size={18} /> Print
        </button>
      </div>

      <SalesStates stats={stats} />
      <SalesFilters
        search={search}
        setSearch={setSearch}
        filter={filter}
        setFilter={setFilter}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
      />
      <SalesTable sales={sales} />
    </main>
  );
};

export default SalesPage;
