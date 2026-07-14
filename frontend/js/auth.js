fetch("http://localhost:5000/api/auth/register")
fetch("http://localhost:5000/api/auth/login")
document.getElementById("signUp")?.addEventListener("click", () => {
  document.getElementById("container").classList.add("right-panel-active");
});
document.getElementById("signIn")?.addEventListener("click", () => {
  document.getElementById("container").classList.remove("right-panel-active");
});

// Register User
document.getElementById("signupForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("signupName").value;
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;

  const res = await fetch(`${API_BASE}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await res.json();
  alert(data.message || "Account created successfully!");
});

// Login
document.getElementById("signinForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("signinEmail").value;
  const password = document.getElementById("signinPassword").value;

  const res = await fetch(`${API_BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
if (data.token) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("role", "admin");
  window.location.href = "admin-dashboard.html";
}

  const data = await res.json();
  if (res.ok) {
    if (data.role === "admin") {
      localStorage.setItem("adminToken", data.token);
      window.location.href = "admin-dashboard.html";
    } else {
      alert("You are not authorized as admin!");
    }
  } else {
    alert(data.message || "Login failed");
  }
});
