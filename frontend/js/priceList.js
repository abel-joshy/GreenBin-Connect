// frontend/js/priceList.js
const API_BASE_URL = "http://localhost:5000";

async function loadPriceListHome() {
  const container = document.getElementById("priceListContainer");
  if (!container) return; // stop if the section isn't on this page

  container.innerHTML = "<p>Loading prices...</p>";

  try {
    const res = await fetch(`${API_BASE_URL}/api/pricelist`);
    if (!res.ok) throw new Error("Failed to fetch price list");

    const data = await res.json();

    container.innerHTML = data.map(item => `
      <div class="item-card">
        <img src="${API_BASE_URL}/uploads/${item.icon || 'default.png'}"
             alt="${item.name}" class="icon" />
        <div class="name">${item.name}</div>
        <div class="price">${item.price}</div>
      </div>
    `).join("");
  } catch (err) {
    console.error("Price list load error:", err);
    container.innerHTML = "<p>⚠️ Failed to load data. Please try again later.</p>";
  }
}

document.addEventListener("DOMContentLoaded", loadPriceListHome);
