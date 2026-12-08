const API_ROOT = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export const ADMIN_API_BASE = `${API_ROOT}/api`;

export class AdminAuthError extends Error {
  constructor(message = "Admin session expired. Please login again.") {
    super(message);
    this.name = "AdminAuthError";
    this.status = 401;
  }
}

export const getAdminToken = () => localStorage.getItem("adminToken");

export const getStoredAdmin = () => {
  try {
    const raw = localStorage.getItem("admin");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearAdminSession = () => {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("admin");
};

export const adminFetch = async (endpoint, options = {}) => {
  const token = getAdminToken();

  if (!token) {
    clearAdminSession();
    throw new AdminAuthError("Please login as admin.");
  }

  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = {
    ...(options.body && !isFormData ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  const response = await fetch(`${ADMIN_API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (response.status === 401 || response.status === 403) {
    clearAdminSession();
    throw new AdminAuthError(data.message || "Admin authentication required.");
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
};
