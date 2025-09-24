const API_BASE = "http://localhost:5000/api"; // nanti ganti ke URL deploy

export async function getItems() {
  const res = await fetch(`${API_BASE}/items`);
  return res.json();
}

export async function addItem(item: { name: string; price: number }) {
  const res = await fetch(`${API_BASE}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  return res.json();
}

export async function deleteItem(id: number) {
  await fetch(`${API_BASE}/items/${id}`, { method: "DELETE" });
}
