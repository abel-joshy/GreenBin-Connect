// 🔒 Check authentication first
const token = localStorage.getItem("token");
const role = localStorage.getItem("role");
if (!token || role !== "admin") {
  // Not logged in or not admin → redirect
  
console.log("Token:", token);
console.log("Role:", role);
}

// 🧭 Logout button
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "index.html";
});

// 🧾 Fetch Pickup Requests
async function fetchPickupRequests() {
  try {
    const res = await fetch("http://localhost:5000/api/pickups", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    const tbody = document.querySelector("#pickupTable tbody");
    tbody.innerHTML = "";

    data.forEach((req) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${req.userName || "N/A"}</td>
        <td>${req.address || "N/A"}</td>
        <td>${req.status || "Pending"}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Error fetching pickup requests:", err);
  }
}

// 💰 Fetch Price List
async function fetchPriceList() {
  try {
    const res = await fetch("http://localhost:5000/api/pricelist", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    const tbody = document.querySelector("#priceTable tbody");
    tbody.innerHTML = "";

    data.forEach((item) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${item.material}</td><td>${item.price}</td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error("Error fetching price list:", err);
  }
}

// ➕ Add or Update Price Item
document
  .getElementById("priceForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const material = document.getElementById("material").value;
    const price = document.getElementById("price").value;

    try {
      const res = await fetch("http://localhost:5000/api/pricelist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ material, price }),
      });

      if (res.ok) {
        alert("Price updated successfully!");
        fetchPriceList();
        e.target.reset();
      } else {
        alert("Failed to update price.");
      }
    } catch (err) {
      console.error("Error updating price:", err);
    }
  });

// 🚀 Initialize Dashboard Data
fetchPickupRequests();
fetchPriceList();
async function fetchPickupRequests() {
  const res = await fetch("http://localhost:5000/api/admin/pickup-requests");
  const data = await res.json();
  const tbody = document.querySelector("#pickupTable tbody");
  tbody.innerHTML = "";

  data.forEach((req) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${req.userName}</td>
      <td>${req.address}</td>
      <td>${req.status}</td>
      <td>
        ${req.status === "Pending"
          ? `<button class="acceptBtn" data-id="${req._id}">Accept</button>
             <button class="rejectBtn" data-id="${req._id}">Reject</button>`
          : "-"
        }
      </td>
      <td><button class="mapBtn" data-lat="${req.location.lat}" data-lng="${req.location.lng}">📍 View</button></td>
    `;
    tbody.appendChild(tr);
  });

  document.querySelectorAll(".mapBtn").forEach(btn => {
    btn.addEventListener("click", () => openMap(btn.dataset.lat, btn.dataset.lng));
  });
}

function openMap(lat, lng) {
  document.getElementById("mapModal").style.display = "block";
  const map = new google.maps.Map(document.getElementById("adminMap"), {
    center: { lat: parseFloat(lat), lng: parseFloat(lng) },
    zoom: 15,
  });
  new google.maps.Marker({
    position: { lat: parseFloat(lat), lng: parseFloat(lng) },
    map,
  });
}

function closeMap() {
  document.getElementById("mapModal").style.display = "none";
}
const listContainer = document.getElementById("priceList");
const form = document.getElementById("addItemForm");

async function loadItems() {
  const res = await fetch("http://localhost:5000/api/pricelist");
  const data = await res.json();
  listContainer.innerHTML = data.map(i => `
    <div class="admin-item">
      <span>${i.category} — ${i.name}</span>
      <input type="text" value="${i.price}" data-id="${i._id}" class="price-input"/>
      <button onclick="updateItem('${i._id}')">Update</button>
      <button onclick="deleteItem('${i._id}')">Delete</button>
    </div>
  `).join('');
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const item = Object.fromEntries(new FormData(form).entries());
  await fetch("http://localhost:5000/api/pricelist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item)
  });
  form.reset();
  loadItems();
});

async function updateItem(id) {
  const input = document.querySelector(`.price-input[data-id="${id}"]`);
  const newPrice = input.value;
  await fetch(`http://localhost:5000/api/pricelist/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ price: newPrice })
  });
  loadItems();
}

async function deleteItem(id) {
  await fetch(`http://localhost:5000/api/pricelist/${id}`, { method: "DELETE" });
  loadItems();
}

loadItems();
