const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function apiRequest(path, options = {}) {
  const token = sessionStorage.getItem("civicflow_token");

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

export async function registerUser(userData) {
  const result = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

  if (!result.data?.token) {
    throw new Error("Registration response did not contain a token.");
  }

  sessionStorage.setItem("civicflow_token", result.data.token);
  return result.data.user;
}

export async function loginUser(email, password) {
  const result = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (!result.data?.token) {
    throw new Error("Login response did not contain a token.");
  }

  sessionStorage.setItem("civicflow_token", result.data.token);
  return result.data.user;
}

export async function getCurrentUser() {
  const result = await apiRequest("/auth/me");
  return result.data.user;
}

export async function createGrievance(grievanceData) {
  const result = await apiRequest("/grievances", {
    method: "POST",
    body: JSON.stringify(grievanceData),
  });

  return result.data.grievance;
}

export async function getMyGrievances() {
  const result = await apiRequest("/grievances/my");
  return result.data.grievances || [];
}

export function logoutUser() {
  sessionStorage.removeItem("civicflow_token");
}
