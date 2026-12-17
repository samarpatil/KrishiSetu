export const BASE_URL = import.meta.env.VITE_API_URL || "/api";
export async function request(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("ks_token");
  const res = await fetch(BASE_URL + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.message || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}
