
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export async function apiRequest(path, options = {}) {
  const token = sessionStorage.getItem("adminToken");

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Request failed (${response.status})`);
  }

  return result;
}

export async function adminLogin(email, password) {
  const result = await apiRequest("/auth/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!result.data?.token) {
    throw new Error("Login response did not contain an authentication token.");
  }

  sessionStorage.setItem("adminToken", result.data.token);
  return result.data.user;
}

export async function getAdminProfile() {
  const result = await apiRequest("/auth/me");
  return result.data.user;
}

export async function getGrievances() {
  const result = await apiRequest("/admin/grievances?page=1&limit=100");
  console.log("Grievance API response:", result);
  return result.data?.grievances || [];
}

export async function updateGrievanceStatus(id, status, remarks = "") {
  return apiRequest(`/admin/grievances/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, remarks }),
  });
}

export function adminLogout() {
  sessionStorage.removeItem("adminToken");
}
