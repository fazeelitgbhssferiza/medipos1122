"use client";

import React, { useEffect, useState } from "react";
import { Package } from "lucide-react";

const ProductTable = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= FETCH PRODUCTS =================
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products"); // Update endpoint if needed
        const data = await res.json();
        setProducts(data || []);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // ================= HELPERS =================
  const getQuantity = (product) => product.qty ?? product.quantity ?? product.stock ?? 0;
  const getPrice = (product) => product.price ?? 0;
  const getSubtotal = (product) => getQuantity(product) * getPrice(product);

  // ================= RENDER =================
  return (
    <div className="rounded-xl shadow-lg bg-white/80 backdrop-blur">
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          {/* ================= HEADER ================= */}
          <thead>
            <tr className="border-b bg-slate-100 text-gray-700">
              <th className="px-3 py-2 text-left font-semibold">Product Name</th>
              <th className="px-3 py-2 text-left font-semibold">Quantity</th>
              <th className="px-3 py-2 text-left font-semibold">Price</th>
              <th className="px-3 py-2 text-left font-semibold">Subtotal</th>
              <th className="px-3 py-2 text-left font-semibold">Category</th>
              <th className="px-3 py-2 text-left font-semibold">Stock</th>
              <th className="px-3 py-2 text-left font-semibold">SKU</th>
              <th className="px-3 py-2 text-left font-semibold">Status</th>
              <th className="px-3 py-2 text-left font-semibold">Actions</th>
            </tr>
          </thead>

          {/* ================= BODY ================= */}
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center py-10">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={9}>
                  <div className="text-center py-14 text-slate-500">
                    <Package className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p className="text-lg font-medium">No products found</p>
                  </div>
                </td>
              </tr>
            ) : (
              products.map((product, index) => (
                <React.Fragment key={product._id || index}>
                  {/* If product has nested products (variants) */}
                  {Array.isArray(product.products) && product.products.length > 0 ? (
                    product.products.map((p, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-gray-100 hover:bg-slate-50 transition"
                      >
                        <td className="px-3 py-2 font-medium text-gray-900">
                          {p.productName || p.name || p.title || "-"}
                        </td>
                        <td className="px-3 py-2">{getQuantity(p)}</td>
                        <td className="px-3 py-2">Rs.{getPrice(p).toLocaleString()}</td>
                        <td className="px-3 py-2">Rs.{getSubtotal(p).toLocaleString()}</td>
                        <td className="px-3 py-2">{p.category || product.category || "-"}</td>
                        <td className="px-3 py-2">{product.stock ?? "-"}</td>
                        <td className="px-3 py-2">{product.sku || "-"}</td>
                        <td className="px-3 py-2">{product.status || "Inactive"}</td>
                        <td className="px-3 py-2">
                          <button className="px-2 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700">
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr className="border-b border-gray-100 hover:bg-slate-50 transition">
                      <td className="px-3 py-2 font-medium text-gray-900">
                        {product.productName || product.name || product.title || "-"}
                      </td>
                      <td className="px-3 py-2">{getQuantity(product)}</td>
                      <td className="px-3 py-2">Rs.{getPrice(product).toLocaleString()}</td>
                      <td className="px-3 py-2">Rs.{getSubtotal(product).toLocaleString()}</td>
                      <td className="px-3 py-2">{product.category || "-"}</td>
                      <td className="px-3 py-2">{product.stock ?? "-"}</td>
                      <td className="px-3 py-2">{product.sku || "-"}</td>
                      <td className="px-3 py-2">{product.status || "Inactive"}</td>
                      <td className="px-3 py-2">
                        <button className="px-2 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700">
                          Edit
                        </button>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductTable;
