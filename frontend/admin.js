/* ============================================================
    AUTH + API CONFIG
============================================================ */
const API = "http://localhost:5000/api";
const token = localStorage.getItem("token");

if (!token) {
  alert("Session expired. Please login again.");
  window.location.href = "admin-login.html";
}

const authHeaders = (extra = {}) => ({
  "Authorization": "Bearer " + token,
  ...extra
});

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

const escapeHtml = text =>
  text?.replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]) || "";

/* ==============================
   NAVIGATION
================================= */
const navButtons = $$(".nav button");
const allSections = $$(".section");

function activateSection(sectionId) {
  navButtons.forEach(btn => btn.classList.remove("active"));
  const clickedBtn = $(`button[data-section="${sectionId}"]`);
  if (clickedBtn) clickedBtn.classList.add("active");

  allSections.forEach(sec => sec.classList.remove("active"));
  const target = $("#" + sectionId);
  if (target) target.classList.add("active");
}

navButtons.forEach(btn => {
  btn.addEventListener("click", () => activateSection(btn.dataset.section));
});

/* ==============================
   GLOBAL STATE
================================= */
/* ============================================================
    GLOBAL STATES
============================================================ */
let pickups = [];
let rejectId = null;
let currentAssignPickupId = null;
let contactMessages = [];
let allUsers = [];
let chatUsers = [];
let activeUser = null;


/* ==============================
   TOAST
================================= */
function toast(msg) {
  const wrap = $("#toastWrap");
  const div = document.createElement("div");
  div.className = "toast";
  div.textContent = msg;
  wrap.appendChild(div);

  requestAnimationFrame(() => div.classList.add("show"));
  setTimeout(() => div.remove(), 3000);
}

/* ==============================
   LOAD PICKUPS
================================= */
async function loadPickups() {
  try {
    const res = await fetch(`${API}/admin/pickups`, {
      headers: authHeaders({ "Content-Type": "application/json" })
    });

    const data = await res.json();

    if (!data.success) {
      $("#requestsList").innerHTML =
        `<p style="color:red;">${data.msg || "Failed to load pickups"}</p>`;
      return;
    }

    pickups = data.pickups;
    renderPickupList();
    renderDashboard();
    renderStatusPie();
     renderRecentPickups(); 
       activateSection("dashboard");

  } catch (err) {
    console.error("Load error:", err);
  }
}
/* ==============================
   RECENT PICKUPS (Dashboard)
================================= */
function renderRecentPickups() {
  const box = $("#recentPickupList");
  if (!box) return; // Prevent crashing when dashboard not visible

  box.innerHTML = "";

  if (!pickups.length) {
    box.innerHTML = `<p style="color:gray;">No recent pickups</p>`;
    return;
  }

  // Sort newest → oldest
  const recent = pickups
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  recent.forEach(p => {
    box.innerHTML += `
      <div class="recent-pickup-card">
        
        <div class="recent-pickup-info">
          <b>${escapeHtml(p.userName)}</b>
          <small>📞 ${escapeHtml(p.phone)}</small>
          <small>${new Date(p.createdAt).toLocaleString()}</small>
        </div>

        <span class="recent-pickup-status ${p.status}">
          ${p.status.toUpperCase()}
        </span>
      </div>
    `;
  });
}


/* ==============================
   RENDER PICKUP CARDS
================================= */
/* ==============================
   RENDER PICKUP CARDS (UPDATED)
================================= */
function renderPickupList() {
  const box = $("#requestsList");
  box.innerHTML = "";

  if (!pickups.length) {
    box.innerHTML = "<p>No pickup requests.</p>";
    return;
  }

  pickups.forEach(p => {
    const scrap = Array.isArray(p.scrapType)
      ? p.scrapType.join(", ")
      : escapeHtml(p.scrapType || "");

    const hasLocation = p.lat && p.lng;

    box.innerHTML += `
      <div class="pickup-card" id="card-${p._id}">

        <h3>${escapeHtml(p.userName)}</h3>

        <p><b>Phone:</b> ${escapeHtml(p.phone)}</p>
        <p><b>Email:</b> ${escapeHtml(p.email)}</p>

        <p><b>Address:</b><br>
          ${escapeHtml(p.address)}, ${escapeHtml(p.city)}, 
          ${escapeHtml(p.state)} - ${escapeHtml(p.pincode)}
        </p>

        <p><b>Scrap Type:</b> ${scrap}</p>
        <p><b>Pickup Date:</b> ${escapeHtml(p.pickupDate || "Not selected")}</p>
        <p><b>Description:</b> ${escapeHtml(p.description || "No description")}</p>

        ${
          p.image || hasLocation
            ? `
            <div class="pickup-media">

              ${p.image ? `
                <img src="${p.image}" class="pickup-photo" alt="User uploaded waste">
              ` : ""}

              ${hasLocation ? `
                <iframe
                  class="pickup-map"
                  src="https://www.google.com/maps?q=${p.lat},${p.lng}&z=15&output=embed"
                  loading="lazy">
                </iframe>
              ` : `<p style="color:#999;">Location not shared</p>`}

            </div>
          `
            : ""
        }

        <p><b>Status:</b> 
          <span class="status ${p.status}">${p.status.toUpperCase()}</span>
        </p>

        <div class="actions">
          ${p.status === "pending" ? `
            <button class="accept-btn" onclick="acceptPickup('${p._id}', '${p.user}')">Accept</button>
            <button class="reject-btn" onclick="openRejectPopup('${p._id}')">Reject</button>
          ` : ""}

          ${p.status === "accepted" ? `
            <button class="assign-btn" data-id="${p._id}" onclick="openAssignPopup('${p._id}')">
              Assign Agent
            </button>
          ` : ""}

          ${p.status === "assigned" ? `
            <button class="track-btn" onclick="openTrackPopup('${p._id}')">Track</button>
            <button class="complete-btn" onclick="completePickup('${p._id}')">Mark Completed</button>
          ` : ""}

          ${p.status === "completed" ? `
            <p style="color:green;"><b>Pickup Completed ✔</b></p>
          ` : ""}
        </div>

      </div>
    `;
  });
}

/* ==============================
   ACCEPT PICKUP
================================= */
async function acceptPickup(id, userId) {
  try {
    const res = await fetch(`${API}/admin/pickups/${id}/accept`, {
      method: "PUT",
      headers: authHeaders()
    });

    const data = await res.json();

    if (data.success) {
      toast("Pickup Accepted ✔");
      await sendSystemMessage(userId, "Your pickup request was ACCEPTED ✔");

    }

  } catch (err) {
    console.error("Accept error:", err);
  }
}

/* ==============================
   ASSIGN POPUP
================================= */
function openAssignPopup(id) {
  currentAssignPickupId = id;
  $("#assignOverlay").style.display = "flex";
}

function closeAssignPopup() {
  $("#assignOverlay").style.display = "none";
}

$("#confirmAssignBtn").onclick = () => {
  closeAssignPopup();

  const assignBtn = document.querySelector(
    `button.assign-btn[data-id="${currentAssignPickupId}"]`
  );

  if (!assignBtn) return;

  const card = assignBtn.closest(".pickup-card");

  // Success popup
  const popup = document.createElement("div");
  popup.className = "pickup-popup";
  popup.textContent = "Agent Assigned Successfully ✔";
  card.appendChild(popup);
  setTimeout(() => popup.remove(), 2000);

  // Convert button → Track
  assignBtn.textContent = "Track";
  assignBtn.classList.remove("assign-btn");
  assignBtn.classList.add("track-btn");
  assignBtn.onclick = () => openTrackPopup(currentAssignPickupId);

  // Add Mark Completed button
  const actions = card.querySelector(".actions");
  const completeBtn = document.createElement("button");
  completeBtn.className = "complete-btn";
  completeBtn.dataset.id = currentAssignPickupId;
  completeBtn.textContent = "Mark Completed";
  completeBtn.onclick = () => completePickup(currentAssignPickupId);
  actions.appendChild(completeBtn);
};

/* ==============================
   TRACK POPUP
================================= */
function openTrackPopup(id) {
  $("#trackOverlay").style.display = "flex";
}
function closeTrackPopup() {
  $("#trackOverlay").style.display = "none";
}

/* ==============================
   COMPLETE PICKUP
================================= */
function completePickup(id) {
  const btn = document.querySelector(`button.complete-btn[data-id="${id}"]`);
  if (!btn) return;

  const card = btn.closest(".pickup-card");

  const popup = document.createElement("div");
  popup.className = "pickup-popup";
  popup.style.background = "#4cd137";
  popup.textContent = "Pickup Completed Successfully ✔";
  card.appendChild(popup);

  setTimeout(() => popup.remove(), 2000);

  btn.remove();

  const done = document.createElement("p");
  done.style.color = "green";
  done.innerHTML = "<b>Pickup Completed ✔</b>";
  card.appendChild(done);
}

/* ==============================
   REJECT POPUP
================================= */
function openRejectPopup(id) {
  rejectId = id;
  $("#rejectOverlay").style.display = "flex";
  $("#rejectPopup").style.display = "block";
}

function closeRejectPopup() {
  $("#rejectOverlay").style.display = "none";
  $("#rejectPopup").style.display = "none";
}

async function rejectPickup() {
  const selected = $("#rejectSelect").value;
  const notes = $("#rejectReason").value.trim();

  if (!selected && !notes) {
    toast("Please select a reason or enter notes");
    return;
  }

  const reason = selected + (notes ? " - " + notes : "");

  try {
    const res = await fetch(`${API}/admin/pickups/${rejectId}/reject`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ reason })
    });

    const data = await res.json();

    if (data.success) {
      await sendSystemMessage(data.userId, `Your pickup request was REJECTED.\nReason: ${reason}`);

      toast("Pickup Rejected");
      closeRejectPopup();
      loadPickups();
    }

  } catch (err) {
    console.error("Reject error:", err);
  }
}

/* ==============================
   SEND SYSTEM MESSAGE
================================= */
async function sendSystemMessage(userId, text) {
  try {
    await fetch(`${API}/messages/send`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ sender: "admin", receiver: userId, text })
    });
  } catch (err) {
    console.error("Message error:", err);
  }
}

/* ==============================
   DASHBOARD + PIE CHART
================================= */
function renderDashboard() {
  $("#totalPickups").innerText = pickups.length;

  const today = new Date().toDateString();
  const todayPickups = pickups.filter(
    p => new Date(p.createdAt).toDateString() === today
  ).length;

  $("#todayPickups").innerText = todayPickups;
}

let chartInstance = null;

function renderStatusPie() {
  const canvas = $("#statusPieChart");
  if (!canvas) return;

  const pending = pickups.filter(p => p.status === "pending").length;
  const accepted = pickups.filter(p => p.status === "accepted").length;
  const assigned = pickups.filter(p => p.status === "assigned").length;
  const completed = pickups.filter(p => p.status === "completed").length;
  const rejected = pickups.filter(p => p.status === "rejected").length;

  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(canvas, {
    type: "pie",
    data: {
      labels: ["Pending", "Accepted", "Assigned", "Completed", "Rejected"],
      datasets: [{
        data: [pending, accepted, assigned, completed, rejected],
        backgroundColor: ["#f7b731", "#20bf6b", "#45aaf2", "#4cd137", "#eb3b5a"]
      }]
    }
  });
}
/* ==============================
   RECENT PICKUPS (Dashboard)
================================*/
function renderRecentPickups() {
  const box = $("#recentPickupList");
  if (!box) return;

  box.innerHTML = "";

  if (!Array.isArray(pickups) || pickups.length === 0) {
    box.innerHTML = `<p style="color:gray;">No recent pickups</p>`;
    return;
  }

  const latest = pickups
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  latest.forEach(p => {
  const name = escapeHtml(p.userName || "Unknown User");
  const phone = escapeHtml(p.phone || "No phone");
  const time = p.createdAt ? new Date(p.createdAt).toLocaleString() : "Unknown time";
  const status = escapeHtml(p.status || "pending");
  const image = p.image || null;

  box.innerHTML += `
    <div class="recent-pickup-card">

      ${
        image
          ? `<img src="${image}" class="recent-pickup-img" />`
          : ""
      }

      <div class="recent-pickup-info">
        <b>${name}</b>
        <small>📞 ${phone}</small>
        <small>${time}</small>
      </div>

      <span class="recent-pickup-status ${status}">
        ${status.toUpperCase()}
      </span>

    </div>
  `;
});
}


/* ============================================================
    GLOBAL
============================================================ */
let priceItems = [];
let editingId = null;

/* ============================================================
    ICON PATH FIXER
============================================================ */
function resolveAdminIcon(icon) {
  if (!icon) return "placeholder.png";

  if (icon.startsWith("/uploads/"))
    return `http://localhost:5000${icon}`;

  if (icon.startsWith("uploads/"))
    return `http://localhost:5000/${icon}`;

  return `http://localhost:5000/uploads/${icon}`;
}

/* ============================================================
    LOAD ALL PRICES FOR ADMIN DASH
============================================================ */
async function loadAdminPrices() {
  try {
    const res = await fetch(`${API}/prices/admin`, {
      headers: {
        "Authorization": "Bearer " + token
      }
    });

    const data = await res.json();

    if (!Array.isArray(data)) {
      console.error("Invalid response for admin prices:", data);
      return;
    }

    priceItems = data;
    renderAdminPriceTable();

  } catch (err) {
    console.error("Failed to load admin prices:", err);
  }
}

/* ============================================================
    RENDER TABLE
============================================================ */
function renderAdminPriceTable() {
  const tbody = document.getElementById("adminPriceTableBody");
  if (!tbody) return;

  tbody.innerHTML = priceItems
    .map(item => `
      <tr>
        <td><img src="${resolveAdminIcon(item.icon)}" class="admin-price-icon"></td>
        <td>${item.name}</td>
        <td>${item.category}</td>
        <td>${item.price}</td>
        <td>
          <button class="edit-btn" onclick="startEditPrice('${item._id}')">Edit</button>
          <button class="delete-btn" onclick="deletePrice('${item._id}')">Delete</button>
        </td>
      </tr>
    `)
    .join("");
}

/* ============================================================
    OPEN EDIT MODAL
============================================================ */
function startEditPrice(id) {
  const item = priceItems.find(x => x._id === id);
  if (!item) return;

  editingId = id;

  document.getElementById("modalTitle").innerText = "Edit Price";

  document.getElementById("modalCategory").value = item.category;
  document.getElementById("modalName").value = item.name;
  document.getElementById("modalValue").value = item.price;

  document.getElementById("currentIconPreview").src = resolveAdminIcon(item.icon);

  // SHOW file input only during ADD
  document.getElementById("modalIcon").style.display = "block";

  document.getElementById("priceModal").classList.add("open");
}

/* ============================================================
    OPEN ADD MODAL
============================================================ */
function openPriceModal() {
  editingId = null;  // 🔥 reset mode to ADD

  // Update modal title
  document.getElementById("modalTitle").innerText = "Add New Price";

  // Clear form fields
  document.getElementById("modalCategory").value = "";
  document.getElementById("modalName").value = "";
  document.getElementById("modalValue").value = "";

  // Reset file input
  document.getElementById("modalIcon").value = "";
  document.getElementById("modalIcon").style.display = "block";

  // Reset preview image
  document.getElementById("currentIconPreview").src = "placeholder.png";

  // OPEN modal
  document.getElementById("priceModal").classList.add("open");
}


/* ============================================================
    SAVE PRICE (ADD + UPDATE)
============================================================ */
async function savePrice() {
  const category = modalCategory.value.trim();
  const name = modalName.value.trim();
  const price = modalValue.value.trim();
  const file = modalIcon.files[0];

  if (!category || !name || !price) {
    alert("All fields are required.");
    return;
  }

  const formData = new FormData();
  formData.append("category", category);
  formData.append("name", name);
  formData.append("price", price);

  if (file) formData.append("icon", file);

 const url = editingId
  ? `${API}/prices/admin/${editingId}`
  : `${API}/prices/admin`;


  const method = editingId ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: authHeaders(),      // 🔥 FIXED
      body: formData
    });

    const data = await res.json();

    console.log("SAVE RESPONSE:", data);  // 🔥 DEBUG

    if (!data.success) {
      alert("Failed to save.");
      return;
    }

    closePriceModal();
    loadAdminPrices();

  } catch (err) {
    console.error("Save price failed:", err);
    alert("Error saving price");
  }
}

// MAKE PUBLIC FOR HTML BUTTON
window.savePrice = savePrice;

/* ============================================================
    DELETE PRICE
============================================================ */
async function deletePrice(id) {
  if (!confirm("Delete this item?")) return;

  try {
    const res = await fetch(`${API}/prices/admin/${id}`, {
      method: "DELETE",
      headers: authHeaders()     // 🔥 token included
    });

    const data = await res.json();

    if (!data.success) {
      alert("Failed to delete item");
      console.error("Delete error:", data);
      return;
    }

    loadAdminPrices();   // 🔥 refresh list

  } catch (err) {
    console.error("Delete failed:", err);
    alert("Error deleting item.");
  }
}

window.deletePrice = deletePrice;

/* ============================================================
    CLOSE MODAL
============================================================ */
function closePriceModal() {
  document.getElementById("priceModal").classList.remove("open");
}

/*==============================================
uploads
============================================*/
async function addNewPrice() {
  const category = document.getElementById("addPriceCategory").value.trim();
  const name = document.getElementById("addPriceName").value.trim();
  const price = document.getElementById("addPriceValue").value.trim();
  const file = document.getElementById("addPriceIcon").files[0];

  if (!category || !name || !price) {
    alert("All fields are required.");
    return;
  }

  const formData = new FormData();
  formData.append("category", category);
  formData.append("name", name);
  formData.append("price", price);
  if (file) formData.append("icon", file);

  try {
    const res = await fetch(`${API}/prices/admin`, {
      method: "POST",
      headers: authHeaders(), // DO NOT set Content-Type!
      body: formData
    });

    const data = await res.json();

    if (!data.success) {
      console.error("Error:", data);
      alert("Failed to add item.");
      return;
    }

    // Reset form
    document.getElementById("addPriceCategory").value = "";
    document.getElementById("addPriceName").value = "";
    document.getElementById("addPriceValue").value = "";
    document.getElementById("addPriceIcon").value = "";
    document.getElementById("addPreview").style.display = "none";

    loadAdminPrices(); // Refresh table

  } catch (err) {
    console.error("Add new price failed:", err);
    alert("Error saving item.");
  }
}


/* ============================================================
    ICON PREVIEW
============================================================ */
document.getElementById("modalIcon").addEventListener("change", e => {
  const file = e.target.files[0];
  if (file) {
    document.getElementById("currentIconPreview").src =
      URL.createObjectURL(file);
  }
});

/* ============================================================
    INIT
============================================================ */
document.addEventListener("DOMContentLoaded", loadAdminPrices);

/* ============================================================
   MESSAGES MODULE — SAFE VERSION (WILL NOT BREAK ANYTHING)
=============================================================== */
/* ============================================================
   ADMIN MESSAGE SYSTEM (FULL WORKING)
============================================================= */

/* ============================================================
   ADMIN MESSAGE SYSTEM (FULL WORKING VERSION)
=============================================================== */

/* API Base */
const MSG_API = `${API}/messages`;

/* Global active user */

/****************************************************
 * 1️⃣ LOAD USERS WHO HAVE MESSAGED ADMIN
 ****************************************************/
async function loadUsersWhoMessaged() {
  const listBox = document.getElementById("msgUserList");
  if (!listBox) return;

  listBox.innerHTML = `<p class="loading">Loading messages...</p>`;

  try {
    const res = await fetch(`${MSG_API}/admin/messages`, {
      headers: authHeaders()
    });

    const data = await res.json();
    console.log("📥 Loaded users:", data);

    if (!data.success || !data.users?.length) {
      listBox.innerHTML = `<p class="empty">No messages yet</p>`;
      return;
    }

    const chatUsers = data.users;

    listBox.innerHTML = chatUsers
      .map(
        (u) => `
        <div class="msg-user" onclick="openChat('${u._id}')">
          <div class="msg-user-head">
            <strong>${escapeHtml(u.name || "Unknown User")}</strong>
            <br>
            <small>${escapeHtml(u.email || "")}</small>
          </div>
          <p class="last-msg">${escapeHtml(u.lastMessage || "No message")}</p>
          <small class="time">${new Date(u.lastTime).toLocaleString()}</small>
        </div>
      `
      )
      .join("");

  } catch (err) {
    console.error("❌ Error loading message users:", err);
    listBox.innerHTML = `<p class="error">Failed to load</p>`;
  }
}
window.loadUsersWhoMessaged = loadUsersWhoMessaged;

/****************************************************
 * 2️⃣ LOAD FULL CHAT WITH A USER
 ****************************************************/
async function openChat(userId) {
  activeUser = userId;

  const chatBox = document.getElementById("chatBox");
  if (!chatBox) return;

  chatBox.innerHTML = `<p class="loading">Loading chat...</p>`;

  try {
    const res = await fetch(`${MSG_API}/admin/messages/${userId}`, {
      headers: authHeaders()
    });

    const data = await res.json();
    console.log("📨 Chat Data:", data);

    if (!data.success || !Array.isArray(data.chat)) {
      chatBox.innerHTML = `<p class="empty">No chat available</p>`;
      return;
    }

    renderChat(data.chat);

  } catch (err) {
    console.error("❌ Chat load error:", err);
    chatBox.innerHTML = `<p class="error">Failed to load chat</p>`;
  }
}
window.openChat = openChat;

/****************************************************
 * 3️⃣ RENDER CHAT MESSAGES
 ****************************************************/
function renderChat(chatArray) {
  const box = document.getElementById("chatBox");
  if (!box) return;

  if (!chatArray.length) {
    box.innerHTML = `<p class="empty">No messages yet</p>`;
    return;
  }

  box.innerHTML = chatArray
    .map((msg) => {
      const isUser = msg.sender === activeUser;
      return `
        <div class="msg-item ${isUser ? "user-msg" : "admin-msg"}">
          <p>${escapeHtml(msg.text)}</p>
          <small>${new Date(msg.createdAt).toLocaleTimeString()}</small>
        </div>
      `;
    })
    .join("");

  box.scrollTop = box.scrollHeight;
}

/****************************************************
 * 4️⃣ SEND ADMIN REPLY
 ****************************************************/
async function sendReply() {
  const input = document.getElementById("replyInput");
  if (!input || !activeUser) return;

  const text = input.value.trim();
  if (!text) return alert("Message cannot be empty.");

  try {
    const res = await fetch(`${MSG_API}/admin/messages/reply`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ userId: activeUser, text })
    });

    const data = await res.json();
    console.log("📤 Reply response:", data);

    if (!data.success) {
      alert("Failed to send message.");
      return;
    }

    input.value = "";

    // Refresh chat + list
    openChat(activeUser);
    loadUsersWhoMessaged();

  } catch (err) {
    console.error("❌ Reply error:", err);
    alert("Failed to send reply.");
  }
}

/****************************************************
 * 5️⃣ ATTACH BUTTON CLICK (IMPORTANT)
 ****************************************************/
window.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("sendReplyBtn");
  if (btn) {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      sendReply();
    });
  }
});

/****************************************************
 * 6️⃣ AUTO LOAD WHEN MESSAGE TAB IS CLICKED
 ****************************************************/
const msgTab = document.querySelector('button[data-section="messages"]');
if (msgTab) {
  msgTab.addEventListener("click", () => {
    loadUsersWhoMessaged();
    document.getElementById("chatBox").innerHTML =
      `<p>Select a user to view chat.</p>`;
  });
}



/* -------------------------------
   Contact Messages Loader
--------------------------------*/
async function loadContactMessages() {
  try {
    const res = await fetch(`${API}/contact/admin`, {
      headers: authHeaders({ "Content-Type": "application/json" })
    });

    const data = await res.json();
    console.log("📩 Contact messages:", data);

    if (!Array.isArray(data)) {
      $("#contactMsgTableBody").innerHTML = `
        <tr><td colspan="4" style="text-align:center;color:red;">
          Failed to load messages
        </td></tr>`;
      return;
    }

    contactMessages = data;
    renderContactMessages();

  } catch (err) {
    console.error("Contact load error:", err);
  }
}

function renderContactMessages() {
  const tbody = $("#contactMsgTableBody");
  tbody.innerHTML = "";

  if (!contactMessages.length) {
    tbody.innerHTML = `
      <tr><td colspan="4" style="text-align:center;color:gray;">
        No messages
      </td></tr>`;
    return;
  }

  tbody.innerHTML = contactMessages
    .map(
      m => `
      <tr>
        <td>${escapeHtml(m.name)}</td>
        <td><a href="mailto:${escapeHtml(m.email)}">${escapeHtml(m.email)}</a></td>
        <td>${escapeHtml(m.message)}</td>
        <td>${new Date(m.createdAt).toLocaleString()}</td>
      </tr>`
    )
    .join("");
}




/* -------------------------------
   LOAD ALL USERS
--------------------------------*/
async function loadUsers() {
  try {
    const res = await fetch(`${API}/users/all`, {
      headers: authHeaders({ "Content-Type": "application/json" })
    });

    const data = await res.json();
    console.log("Users:", data);

    if (!Array.isArray(data)) {
      $("#usersTableBody").innerHTML = `
        <tr>
          <td colspan="4" style="color:red;text-align:center;">
            Failed to load users
          </td>
        </tr>`;
      return;
    }

    allUsers = data;
    renderUsers();

  } catch (err) {
    console.error("Users load error:", err);
  }
}
function renderUsers() {
  const tbody = $("#usersTableBody");
  tbody.innerHTML = "";

  if (!allUsers.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center;color:gray;">
          No users found
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = allUsers.map(u => `
    <tr>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>${u.phone || "N/A"}</td>
      <td>${new Date(u.createdAt).toLocaleString()}</td>
    </tr>
  `).join("");
}
/* ==========================================
      AGENTS — FRONTEND (JS + HTML SUPPORT)
========================================== */

// JS Agents (Added by Admin)
let agents = [];
let editIndex = null;

/* -------------------------------
    IMAGE PREVIEW (ADD AGENT)
--------------------------------*/
$("#agentImg").addEventListener("change", e => {
  const f = e.target.files[0];
  if (f) {
    $("#agentImgPreview").src = URL.createObjectURL(f);
    $("#agentImgPreview").style.display = "block";
  }
});

/* -------------------------------
            ADD AGENT
--------------------------------*/
function addAgent() {
  const name = $("#agentName").value.trim();
  const phone = $("#agentPhone").value.trim();
  const email = $("#agentEmail").value.trim();
  const address = $("#agentAddress").value.trim();
  const vehicle = $("#agentVehicle").value.trim();
  const imgFile = $("#agentImg").files[0];

  if (!name || !phone || !email || !address || !vehicle) {
    alert("Please fill all fields");
    return;
  }

  const imgUrl = imgFile ? URL.createObjectURL(imgFile) : "/assets/default.png";

  agents.push({ name, phone, email, address, vehicle, imgUrl });

  renderAgents();

  // Reset form
  $("#agentName").value = "";
  $("#agentPhone").value = "";
  $("#agentEmail").value = "";
  $("#agentAddress").value = "";
  $("#agentVehicle").value = "";
  $("#agentImg").value = "";
  $("#agentImgPreview").style.display = "none";
}

$("#addAgentBtn").addEventListener("click", addAgent);

/* -------------------------------
            RENDER JS AGENTS
--------------------------------*/
function renderAgents() {
  const list = $("#agentsList");

  // KEEP original HTML agents
  const htmlAgents = Array.from(list.querySelectorAll(".agent-card"));

  list.innerHTML = "";

  // Render HTML dummy agents back
  htmlAgents.forEach(agentHTML => list.appendChild(agentHTML));

  // Render JS-added agents
  agents.forEach((a, i) => {
    list.innerHTML += `
      <div class="agent-card">
        <img src="${a.imgUrl}" class="agent-photo">

        <div class="agent-info">
          <b>${a.name}</b>
          <p>📞 ${a.phone}</p>
          <p>✉️ ${a.email}</p>
          <p>📍 ${a.address}</p>
          <p>🚚 ${a.vehicle}</p>
        </div>

        <div class="agent-actions">
          <button class="view-btn" onclick="viewAgent(${i})">View</button>
          <button class="edit-btn" onclick="editAgent(${i})">Edit</button>
          <button class="delete-btn" onclick="deleteAgent(${i})">Delete</button>
        </div>
      </div>
    `;
  });
}


/* -------------------------------
          VIEW (JS AGENT)
--------------------------------*/
function viewAgent(i) {
  const a = agents[i];

  $("#viewName").innerText = a.name;
  $("#viewPhone").innerText = a.phone;
  $("#viewEmail").innerText = a.email;
  $("#viewAddress").innerText = a.address;
  $("#viewVehicle").innerText = a.vehicle;
  $("#viewImg").src = a.imgUrl;

  $("#viewAgentModal").classList.add("show");
}

function closeView() {
  $("#viewAgentModal").classList.remove("show");
}

/* -------------------------------
          EDIT (JS AGENT)
--------------------------------*/
function editAgent(i) {
  editIndex = i;
  const a = agents[i];

  $("#editName").value = a.name;
  $("#editPhone").value = a.phone;
  $("#editEmail").value = a.email;
  $("#editAddress").value = a.address;
  $("#editVehicle").value = a.vehicle;
  $("#editImgPreview").src = a.imgUrl;

  $("#editAgentModal").classList.add("show");
}

// live image preview
$("#editImg").addEventListener("change", e => {
  const f = e.target.files[0];
  if (f) $("#editImgPreview").src = URL.createObjectURL(f);
});

// save edits
$("#saveEditBtn").addEventListener("click", () => {
  const a = agents[editIndex];

  a.name = $("#editName").value.trim();
  a.phone = $("#editPhone").value.trim();
  a.email = $("#editEmail").value.trim();
  a.address = $("#editAddress").value.trim();
  a.vehicle = $("#editVehicle").value.trim();

  const file = $("#editImg").files[0];
  if (file) a.imgUrl = URL.createObjectURL(file);

  renderAgents();
  closeEdit();
});

function closeEdit() {
  $("#editAgentModal").classList.remove("show");
}

/* -------------------------------
        DELETE (JS AGENT)
--------------------------------*/
function deleteAgent(i) {
  if (!confirm("Delete this agent?")) return;
  agents.splice(i, 1);
  renderAgents();
}

/* ==============================================
   HTML DUMMY AGENTS — VIEW / EDIT / DELETE
============================================== */
function viewAgentHTML(btn) {
  const card = btn.closest(".agent-card");

  $("#viewName").innerText = card.querySelector("b").innerText;
  $("#viewPhone").innerText = card.querySelectorAll("p")[0].innerText.replace("📞 ", "");
  $("#viewEmail").innerText = card.querySelectorAll("p")[1].innerText.replace("✉️ ", "");
  $("#viewAddress").innerText = card.querySelectorAll("p")[2].innerText.replace("📍 ", "");
  $("#viewVehicle").innerText = card.querySelectorAll("p")[3].innerText.replace("🚚 ", "");
  $("#viewImg").src = card.querySelector("img").src;

  $("#viewAgentModal").classList.add("show");
}

function editAgentHTML(btn) {
  const card = btn.closest(".agent-card");

  $("#editName").value = card.querySelector("b").innerText;
  $("#editPhone").value = card.querySelectorAll("p")[0].innerText.replace("📞 ", "");
  $("#editEmail").value = card.querySelectorAll("p")[1].innerText.replace("✉️ ", "");
  $("#editAddress").value = card.querySelectorAll("p")[2].innerText.replace("📍 ", "");
  $("#editVehicle").value = card.querySelectorAll("p")[3].innerText.replace("🚚 ", "");
  $("#editImgPreview").src = card.querySelector("img").src;

  $("#editAgentModal").classList.add("show");
}

function deleteAgentHTML(btn) {
  if (!confirm("Delete this agent?")) return;
  btn.closest(".agent-card").remove();
}
// JS Agents
window.viewAgent = viewAgent;
window.editAgent = editAgent;
window.deleteAgent = deleteAgent;

// HTML dummy agents
window.viewAgentHTML = viewAgentHTML;
window.editAgentHTML = editAgentHTML;
window.deleteAgentHTML = deleteAgentHTML;

// Modal close functions
window.closeView = closeView;
window.closeEdit = closeEdit;


/* ================================
    SETTINGS — ADMIN PROFILE
================================ */

// Load admin profile from localStorage (never load password)
document.getElementById("adminProfilePic").addEventListener("change", e => {
  const file = e.target.files[0];
  if (file) {
    document.getElementById("adminProfilePreview").src = URL.createObjectURL(file);
  }
});

window.addEventListener("DOMContentLoaded", () => {
  const admin = JSON.parse(localStorage.getItem("adminProfile") || "{}");

  if (admin.name) $("#adminFullName").value = admin.name;
  if (admin.email) $("#adminEmail").value = admin.email;
  if (admin.phone) $("#adminPhone").value = admin.phone;

  // DO NOT load password
  $("#adminNewPassword").value = "";
  $("#adminConfirmPassword").value = "";

  if (admin.photo) $("#adminProfilePreview").src = admin.photo;
});

/* Profile Image Preview */
$("#adminProfilePic").addEventListener("change", e => {
  const f = e.target.files[0];
  if (f) {
    $("#adminProfilePreview").src = URL.createObjectURL(f);
  }
});

/* Save Settings */
$("#saveAdminSettingsBtn").addEventListener("click", () => {
  const name = $("#adminFullName").value.trim();
  const email = $("#adminEmail").value.trim();
  const phone = $("#adminPhone").value.trim();
  const pass = $("#adminNewPassword").value.trim();
  const confirm = $("#adminConfirmPassword").value.trim();

  if (!name || !email || !phone) {
    alert("Please fill all required fields.");
    return;
  }

  if (pass && pass !== confirm) {
    alert("Passwords do not match.");
    return;
  }

  const updatedData = {
    name,
    email,
    phone,
    photo: $("#adminProfilePreview").src
  };

  // Save password only if entered
  if (pass) updatedData.password = pass;

  // Save to localStorage
  localStorage.setItem("adminProfile", JSON.stringify(updatedData));

  // Clear password fields for security
  $("#adminNewPassword").value = "";
  $("#adminConfirmPassword").value = "";

  alert("Profile updated successfully!");
});
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.innerText = msg;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}





function startTracker() {
  const m1 = document.getElementById("moveMarker1");
  const m2 = document.getElementById("moveMarker2");

  if (!m1 || !m2) return;

  let x1 = 40, y1 = 40;
  let x2 = 260, y2 = 180;

  setInterval(() => {
    x1 += 1;
    y1 += 0.6;

    x2 -= 0.8;
    y2 -= 0.5;

    m1.style.left = x1 + "px";
    m1.style.top = y1 + "px";

    m2.style.left = x2 + "px";
    m2.style.top = y2 + "px";

    if (x1 > 300) x1 = 40;
    if (y1 > 220) y1 = 40;

    if (x2 < 40) x2 = 260;
    if (y2 < 40) y2 = 180;

  }, 50);
}

window.addEventListener("DOMContentLoaded", startTracker);

/* ===============================
   INIT ON LOAD
================================= */
window.addEventListener("DOMContentLoaded", () => {

  // Load stored admin profile
  const admin = JSON.parse(localStorage.getItem("adminProfile") || "{}");

  $("#adminName").innerText = "Welcome " + (admin.name || "Admin");
  $("#adminEmail").innerText = admin.email || "admin@example.com";

  // OLD FEATURES
  loadPickups();
  loadContactMessages();
  loadUsers();
  loadAdminPrices();   // correct price load function

  // NEW CHAT SYSTEM
  loadUsersWhoMessaged();   // ⬅ Load all users who messaged the admin

  // Set default UI section
  activateSection("dashboard");

  // Extra tracker
  startTracker();
});

function refreshDashboard() {
  console.log("Refreshing dashboard...");

  // Reload user info
  if (typeof loadAdminProfile === "function") loadAdminProfile();

  // Reload price list
  if (typeof loadAdminPrices === "function") loadAdminPrices();

  // Reload agents list
  if (typeof renderAgents === "function") renderAgents();

  // Reload messages user list
  if (typeof loadUsersWhoMessaged === "function") loadUsersWhoMessaged();

  // Reload users list (if exists)
  if (typeof loadUsers === "function") loadUsers();

  // Reload pickup requests
  if (typeof loadPickupRequests === "function") loadPickupRequests();

  // Reload promotions
  if (typeof loadPromotions === "function") loadPromotions();

  // Soft feedback
  const btn = document.getElementById("refreshBtn");
  btn.innerText = "Refreshing...";
  btn.disabled = true;

  setTimeout(() => {
    btn.innerText = "Refresh";
    btn.disabled = false;
  }, 600);
}
document.getElementById("refreshBtn").addEventListener("click", refreshDashboard);
