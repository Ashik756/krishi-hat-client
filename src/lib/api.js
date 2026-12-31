import { getJwt } from "./auth-client";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function apiFetch(path, options = {}) {
  const { auth = true, ...fetchOptions } = options;
  const headers = { ...(fetchOptions.headers || {}) };
  const isFormData = fetchOptions.body instanceof FormData;

  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  let body = fetchOptions.body;
  if (body && typeof body === "object" && !isFormData) {
    body = JSON.stringify(body);
  }

  if (auth) {
    const token = await getJwt();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...fetchOptions, body, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}
