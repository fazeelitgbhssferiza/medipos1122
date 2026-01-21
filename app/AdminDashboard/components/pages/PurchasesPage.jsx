"use client";

import React, { useState, useEffect } from "react";
import { Plus, CheckCircle, AlertTriangle } from "lucide-react";
import PurchasesModal from "../purchases/PurchasesModal";
import PartialPaymentModal from "../purchases/PartialPaymentModal";
import { apiRequest } from "./../../authservice/api";

const PurchasesPage = () => {
  const [openModal, setOpenModal] = useState(false);
  const [openPartialModal, setOpenPartialModal] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // ---------------- FETCH ----------------
  const fetchPurchases = async () => {
    setLoading(true);
    try {
      const response = await apiRequest("/purchases", "GET");
      setPurchases(response?.data || []);
    } catch (error) {
      console.error("Failed to fetch purchases:", error);
      setErrorMessage("Failed to fetch purchases");
      setShowError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  // ---------------- FILTER ----------------
  const supplierNames = [...new Set(purchases.map((p) => p.supplier))];
  const filteredPurchases = selectedSupplier
    ? purchases.filter((p) => p.supplier === selectedSupplier)
    : purchases;

  // ---------------- PARTIAL PAYMENT ----------------
  const handlePartialPayment = () => {
    const purchaseForPartial = purchases.find(
      (p) => p.paymentStatus === "Pending" || p.paymentStatus === "Partial"
    );

    if (!purchaseForPartial) {
      setErrorMessage("No purchase available for partial payment");
      setShowError(true);
      return;
    }

    setSelectedPurchase(purchaseForPartial);
    setOpenPartialModal(true);
  };

  // ---------------- HELPERS ----------------
  const getQuantity = (prod) => prod.qty ?? prod.quantity ?? 0;

  const getDisplayRecords = () => {
    let records = [];
    filteredPurchases.forEach((p) => {
      // Full purchase record
      records.push({
        ...p,
        isPartial: false,
        displayPaid: p.paidAmount,
        displayBalance: (p.totalAmount || 0) - (p.paidAmount || 0),
        displayDate: p.purchaseDate,
      });

      // Partial payments as separate records
      if (p.partialPayments?.length) {
        p.partialPayments.forEach((part) => {
          records.push({
            ...p,
            isPartial: true,
            displayPaid: part.amount,
            displayBalance: (p.totalAmount || 0) - part.amount,
            displayDate: part.date,
            partialId: part.id,
          });
        });
      }
    });
    return records;
  };

  // ---------------- PRINT ----------------
  const handlePrintInvoice = (purchase) => {
    const printWindow = window.open("", "_blank");

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${purchase.invoiceNumber}</title>
          <style>
            body { font-family: Arial; padding: 20px; }
            h2, h3 { text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #000; padding: 6px; text-align: center; font-size: 12px; }
            th { background: #eee; }
          </style>
        </head>
        <body>
          <h2>Invoice: ${purchase.invoiceNumber}</h2>
          <h3>Supplier: ${purchase.supplier} | Date: ${new Date(
      purchase.displayDate
    ).toLocaleDateString()}</h3>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Product Name</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${purchase.products
                ?.map(
                  (prod, idx) => `
                <tr>
                  <td>${idx + 1}</td>
                  <td>${prod.productName || prod.name || prod.title}</td>
                  <td>${getQuantity(prod)}</td>
                  <td>Rs.${prod.price?.toFixed(2) || 0}</td>
                  <td>Rs.${(getQuantity(prod) * (prod.price || 0)).toFixed(2)}</td>
                </tr>
              `
                )
                .join("")}
              <tr>
                <td colspan="4" style="text-align:right;font-weight:bold;">Total</td>
                <td>Rs.${purchase.totalAmount?.toFixed(2) || 0}</td>
              </tr>
              <tr>
                <td colspan="4" style="text-align:right;font-weight:bold;">Paid</td>
                <td>Rs.${purchase.displayPaid?.toFixed(2) || 0}</td>
              </tr>
              <tr>
                <td colspan="4" style="text-align:right;font-weight:bold;">Balance</td>
                <td>Rs.${purchase.displayBalance?.toFixed(2) || 0}</td>
              </tr>
            </tbody>
          </table>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.print();
  };

  return (
    <main className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Purchases</h1>
          <p className="text-sm text-slate-600">Manage purchase orders</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setOpenModal(true)}
            className="inline-flex items-center gap-1 h-8 px-3 text-sm text-white rounded-md bg-teal-600 hover:bg-teal-700"
          >
            <Plus size={16} /> New Purchase
          </button>

          <button
            onClick={handlePartialPayment}
            className="inline-flex items-center gap-1 h-8 px-3 text-sm text-white rounded-md bg-orange-600 hover:bg-orange-700"
          >
            <Plus size={16} /> Partial Payment
          </button>
        </div>
      </div>

      {/* Supplier Select */}
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm font-medium">Select Supplier:</label>
        <select
          value={selectedSupplier}
          onChange={(e) => setSelectedSupplier(e.target.value)}
          className="border rounded px-2 py-1 text-sm"
        >
          <option value="">All Suppliers</option>
          {supplierNames.map((name, i) => (
            <option key={i} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* Purchases Table */}
      {loading ? (
        <p className="text-center text-sm">Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border text-sm bg-white">
            <thead className="bg-teal-600 text-white text-xs">
              <tr>
                <th>#</th>
                <th>Supplier</th>
                <th>Date</th>
                <th>Invoice</th>
                <th>Product Name</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Subtotal</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Status</th>
                <th>Print</th>
              </tr>
            </thead>
            <tbody>
              {getDisplayRecords().map((p) => (
                <React.Fragment key={p._id + (p.isPartial ? "-partial-" + p.partialId : "")}>
                  {p.products?.map((prod, idx) => (
                    <tr key={idx} className={`border-b text-center ${p.isPartial ? "bg-yellow-50" : ""}`}>
                      <td>{idx + 1}</td>
                      {idx === 0 && (
                        <>
                          <td rowSpan={p.products.length}>{p.supplier}</td>
                          <td rowSpan={p.products.length}>{new Date(p.displayDate).toLocaleDateString()}</td>
                          <td rowSpan={p.products.length}>{p.invoiceNumber}</td>
                        </>
                      )}
                      <td>{prod.productName || prod.name || prod.title}</td>
                      <td>{getQuantity(prod)}</td>
                      <td>Rs.{prod.price?.toFixed(2) || 0}</td>
                      <td>Rs.{(getQuantity(prod) * (prod.price || 0)).toFixed(2)}</td>
                      {idx === 0 && (
                        <>
                          <td rowSpan={p.products.length}>Rs.{p.totalAmount?.toFixed(2) || 0}</td>
                          <td rowSpan={p.products.length}>Rs.{p.displayPaid?.toFixed(2) || 0}</td>
                          <td rowSpan={p.products.length}>Rs.{p.displayBalance?.toFixed(2) || 0}</td>
                          <td rowSpan={p.products.length}>{p.purchaseStatus}</td>
                          <td rowSpan={p.products.length}>
                            <button
                              onClick={() => handlePrintInvoice(p)}
                              className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                              Print
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      {openModal && (
        <PurchasesModal
          onClose={() => {
            setOpenModal(false);
            fetchPurchases();
          }}
        />
      )}
      {openPartialModal && selectedPurchase && (
        <PartialPaymentModal
          purchase={selectedPurchase}
          onClose={() => setOpenPartialModal(false)}
          onUpdate={fetchPurchases}
        />
      )}

      {/* Alerts */}
      {showError && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl text-center">
            <AlertTriangle className="w-10 h-10 text-red-600 mx-auto mb-2" />
            <p>{errorMessage}</p>
          </div>
        </div>
      )}

      {showSuccess && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl text-center">
            <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-2" />
            <p>Success</p>
          </div>
        </div>
      )}
    </main>
  );
};

export default PurchasesPage;
