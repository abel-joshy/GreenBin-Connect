const API_URL = "http://localhost:5000/api";

document.getElementById("pickupForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const pickup = {
    username: document.getElementById("username").value,
    address: document.getElementById("address").value,
    quantity: document.getElementById("quantity").value,
  };

  await fetch(`${API_URL}/pickup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pickup),
  });

  alert("Pickup request submitted successfully!");
  e.target.reset();
});
