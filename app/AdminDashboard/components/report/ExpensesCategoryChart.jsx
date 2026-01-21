"use client";

import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { apiRequest } from "../../authservice/api";

const ExpensesCategoryChart = () => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = [
    "#0EA5E9", "#F87171", "#34D399", "#FBBF24", "#A78BFA",
    "#F472B6", "#A3E635", "#FCD34D", "#60A5FA", "#818CF8",
    "#F59E0B", "#E11D48"
  ];

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const res = await apiRequest("/expenses");
        let data = Array.isArray(res?.data) ? res.data : res?.data?.data || [];

        // Filter for the last 30 days
        const today = new Date();
        const last30Days = new Date();
        last30Days.setDate(today.getDate() - 30);

        const filteredData = data.filter(exp => new Date(exp.date) >= last30Days);

        // Count number of expenses per category
        const counts = {};
        filteredData.forEach(exp => {
          const category = exp.category || "Other";
          counts[category] = (counts[category] || 0) + 1;
        });

        // Convert to array for Recharts
        const chartArray = Object.keys(counts).map(category => ({
          category,
          value: counts[category],
        }));

        setChartData(chartArray);
      } catch (error) {
        console.error("Failed to fetch expenses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, []);

  if (loading) {
    return (
      <div className="rounded-xl shadow-lg bg-white/80 backdrop-blur border border-gray-200 p-6 text-center">
        Loading expense data...
      </div>
    );
  }

  if (!chartData || chartData.length === 0) {
    return (
      <div className="rounded-xl shadow-lg bg-white/80 backdrop-blur border border-gray-200 p-6 text-center">
        No expense data available for the last 30 days
      </div>
    );
  }

  const totalValue = chartData.reduce((sum, item) => sum + (item.value || 0), 0);

  return (
    <div className="rounded-xl shadow-lg bg-white/80 backdrop-blur border border-gray-200">
      <div className="flex flex-col space-y-1.5 p-6">
        <h3 className="font-semibold text-lg text-gray-800">Expenses by Category (Last 30 Days)</h3>
      </div>
      <div className="p-6 pt-0 w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={80}
              innerRadius={40}
              paddingAngle={3}
              label={({ category, value }) =>
                `${category} ${(value / totalValue * 100).toFixed(1)}%`
              }
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => `${value} record(s)`} />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ExpensesCategoryChart;
