"use client";

import { useState, useEffect } from "react";
import ProductsCard from "../POS/ProductsCard";
import CartCard from "../POS/CartCard";
import { apiRequest } from "./../../authservice/api";

export default function POSPage() {
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ---------------- FETCH PRODUCTS ----------------
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await apiRequest("/products", { method: "GET" });
      setProducts(res?.data || res);
    } catch (err) {
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ---------------- ADD TO CART ----------------
  const addToCart = (product) => {
    setCart((prev) => {
      // 🔑 UNIQUE KEY: ID + COST
      const uniqueKey = `${product._id}-${product.cost}`;

      const exists = prev.find((item) => item.key === uniqueKey);

      if (exists) {
        return prev.map((item) =>
          item.key === uniqueKey
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [
        ...prev,
        {
          ...product,
          qty: 1,
          key: uniqueKey,
        },
      ];
    });
  };

  // ---------------- CART ACTIONS ----------------
  const removeItem = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const increaseQty = (key) => {
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, qty: item.qty + 1 } : item
      )
    );
  };

  const decreaseQty = (key) => {
    setCart((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, qty: item.qty > 1 ? item.qty - 1 : 1 }
          : item
      )
    );
  };

  if (loading) return <p>Loading products...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="md:-ml-60 flex flex-col md:flex-row gap-4 p-4 md:-mt-4">
      <div className="md:w-2/3">
        <ProductsCard products={products} addToCart={addToCart} />
      </div>

      <div className="md:w-1/3">
        <CartCard
          cart={cart}
          removeItem={removeItem}
          increaseQty={increaseQty}
          decreaseQty={decreaseQty}
        />
      </div>
    </div>
  );
}
