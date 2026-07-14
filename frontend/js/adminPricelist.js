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
