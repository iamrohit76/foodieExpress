const API_ROOT = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export class SupportAuthError extends Error {
  constructor(message) {
    super(message);
    this.name = "SupportAuthError";
    this.status = 401;
  }
}

export const supportRequest = async (
  endpoint,
  { token, method = "GET", body, attachment } = {}
) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let requestBody;
  if (attachment || (body && typeof FormData !== "undefined" && body instanceof FormData)) {
    requestBody =
      body instanceof FormData ? body : new FormData();
    if (body && !(body instanceof FormData)) {
      Object.entries(body).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          requestBody.append(key, String(value));
        }
      });
    }
    if (attachment) requestBody.append("attachment", attachment);
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(`${API_ROOT}/api${endpoint}`, {
    method,
    headers,
    body: requestBody,
    cache: "no-store",
  });
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  if (response.status === 401 || response.status === 403) {
    throw new SupportAuthError(data.message || "Please login to continue.");
  }
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status}).`);
  }
  return data;
};
