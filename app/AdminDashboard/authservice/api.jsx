"use client";

import axios from "axios";
import { toast } from "react-hot-toast";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api";

/**
 * Generic API request function
 */
export async function apiRequest(
  endpoint,
  {
    method = "GET",
    data = null,
    headers = {},
    includeAuth = false,
    formData = false,
    successMessage = null,
    timeout = 30 * 60 * 1000, // 30 minutes
    params = null,
    onUploadProgress = null,
    fullResponse = false, // return full Axios response if true
  } = {}
) {
  try {
    let finalHeaders = { ...headers };

    // ----------------------------
    // FormData and Content-Type
    // ----------------------------
    if (formData) {
      if (!(data instanceof FormData)) {
        console.warn("apiRequest: formData=true but data is not FormData");
      }
      delete finalHeaders["Content-Type"]; // Let browser handle it
    } else if (data && typeof data === "object") {
      finalHeaders["Content-Type"] = "application/json";
      data = JSON.stringify(data);
    }

    // ----------------------------
    // Authorization
    // ----------------------------
    if (includeAuth && typeof window !== "undefined") {
      const token = localStorage.getItem("authToken");
      if (token) finalHeaders["Authorization"] = `Bearer ${token}`;
    }

    // ----------------------------
    // Build URL
    // ----------------------------
    const url = `${BASE_URL}${endpoint.startsWith("/") ? endpoint : "/" + endpoint}`;

    if (process.env.NODE_ENV === "development") {
      console.log("API Request:", {
        url,
        method,
        headers: finalHeaders,
        params,
        sendingFormData: formData,
        data,
      });
    }

    // ----------------------------
    // Axios config
    // ----------------------------
    const config = {
      url,
      method: method.toUpperCase(),
      headers: finalHeaders,
      timeout,
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      params,
      onUploadProgress: typeof onUploadProgress === "function" ? onUploadProgress : undefined,
    };

    if (!["GET", "HEAD"].includes(config.method)) {
      config.data = data;
    }

    // ----------------------------
    // Make request
    // ----------------------------
    const response = await axios(config);

    // ----------------------------
    // Success Toast (non-GET by default)
    // ----------------------------
    const msg = successMessage || response.data?.message;
    if (msg && typeof window !== "undefined" && !["GET", "HEAD"].includes(config.method)) {
      toast.success(msg);
    }

    return fullResponse ? response : response.data;
  } catch (error) {
    console.error("API Request Error:", error);

    const errorMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      (error.code === "ECONNABORTED"
        ? "Request timed out. Please try again."
        : null) ||
      (error.message?.includes("Network Error")
        ? "Network error — check your internet connection."
        : null) ||
      error.message ||
      "Something went wrong";

    if (typeof window !== "undefined") toast.error(errorMessage);

    // Preserve original Axios error
    const customError = new Error(errorMessage);
    customError.original = error;
    throw customError;
  }
}
