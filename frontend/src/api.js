const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export async function fetchTrees() {
  const res = await fetch(`${API_BASE}/trees`);
  if (!res.ok) {
    throw new Error("Failed to fetch trees");
  }
  return res.json();
}

export async function createTree(payload) {
  const res = await fetch(`${API_BASE}/trees`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("Failed to create tree");
  }
  return res.json();
}

export async function updateTree(id, payload) {
  const res = await fetch(`${API_BASE}/trees/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("Failed to update tree");
  }
  return res.json();
}