/* ============================================================
   GLOBAL
============================================================ */
const API = "http://localhost:5000/api";

const $ = (q) => document.querySelector(q);
const $$ = (q) => document.querySelectorAll(q);

/* Page IDs */
const PAGES = {
  home: "page-home",
  pickups: "page-pickups",
  rewards: "page-rewards",
  support: "page-support",
  account: "page-account",
  settings: "page-settings"
};

/* ============================================================
   ON PAGE LOAD
============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  setupSidebarNavigation();
  setWelcomeUser();
  switchPage("home");
  loadPickupStatus();
});

/* ============================================================
   SIDEBAR NAVIGATION
============================================================ */
function setupSidebarNavigation() {
  const navItems = $$(".nav-item");

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      const page = item.dataset.page;

      if (page === "logout") return logoutUser();

      // Update active style
      navItems.forEach((n) => n.classList.remove("active"));
      item.classList.add("active");

      switchPage(page);
    });
  });
}

/* Switch page */
function switchPage(pageId) {
  Object.values(PAGES).forEach((sec) => {
    $("#" + sec).classList.remove("active");
  });

  $("#" + PAGES[pageId]).classList.add("active");
}
// Go to website home page
document.getElementById("goHomeBtn").addEventListener("click", () => {
  window.location.href = "index.html";
});

/* ============================================================
   SET WELCOME USER
============================================================ */
function setWelcomeUser() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (user && user.name) {
    $("#welcomeUser").textContent = `Welcome, ${user.name} 👋`;
  }
}


/* ============================================================
   LOAD PICKUP STATUS
============================================================ */
/* ============================================================
   LOAD USER PICKUP STATUS
============================================================ */
async function loadPickupStatus() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return showNoRequest();

    const res = await fetch(`${API}/pickups/user`, {
      headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();

    // No pickup found
    if (!data.success || !data.pickup) {
      showNoRequest();
      return;
    }

    const pickup = data.pickup;

    // If rejected → show reason box
    if (pickup.status === "rejected") {
      showRejected(pickup.adminMessage);
      return;
    }

    // Normal status update
    updateTracker(pickup.status);

  } catch (err) {
    console.error("Pickup load error:", err);
    showNoRequest();
  }
}

/* ============================================================
   SHOW NO REQUEST BOX
============================================================ */
function showNoRequest() {
  $("#noRequestBox").style.display = "block";
  $("#pickupTracker").style.display = "none";
  $("#pickupNote").textContent = "";
  $("#rejectedBox").innerHTML = "";
}

/* ============================================================
   SHOW REJECTED BOX
============================================================ */
function showRejected(reason) {
  $("#noRequestBox").style.display = "none";
  $("#pickupTracker").style.display = "none";

  $("#rejectedBox").innerHTML = `
    <div class="reject-message">
      <h3 style="color:#e84118;">Pickup Rejected ❌</h3>
      <p><b>Reason:</b> ${reason || "No reason provided"}</p>
    </div>
  `;
}

/* ============================================================
   UPDATE PICKUP TRACKER UI
============================================================ */
function updateTracker(status) {
  // Convert backend "pending" → tracker step "request"
  const trackerStatus = status === "pending" ? "request" : status;

  const steps = ["request", "accepted", "assigned", "completed"];

  $("#noRequestBox").style.display = "none";
  $("#pickupTracker").style.display = "flex";
  $("#rejectedBox").innerHTML = "";

  steps.forEach((step, index) => {
    const stepEl = $("#step-" + step);
    const line = document.querySelectorAll(".active-line")[index - 1];

    // Reset classes
    stepEl.classList.remove("active", "completed");

    // Determine if completed/active
    const isDone = steps.indexOf(trackerStatus) >= index;

    if (isDone) stepEl.classList.add("completed");
    if (trackerStatus === step) stepEl.classList.add("active");

    if (line) line.style.width = isDone ? "100%" : "0";
  });

  updateNote(status);
}

/* ============================================================
   STATUS NOTES BELOW TRACKER
============================================================ */
function updateNote(status) {
  const notes = {
    pending: "Your pickup request was submitted.",
    accepted: "Pickup accepted. Waiting for agent assignment.",
    assigned: "Agent assigned. They will arrive soon.",
    completed: "Pickup completed successfully! Thank you for recycling ♻️",
    rejected: "Your pickup was rejected."
  };

  $("#pickupNote").textContent = notes[status] || "";
}

/* ============================================================
   ON PAGE LOAD
============================================================ */
document.addEventListener("DOMContentLoaded", loadPickupStatus);
/* ============================================================
   LOAD USER PICKUP STATUS
============================================================ */
async function loadPickupStatus() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return showNoRequest();

    const res = await fetch(`${API}/pickups/user`, {
      headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();

    // No pickup found
    if (!data.success || !data.pickup) {
      showNoRequest();
      return;
    }

    const pickup = data.pickup;

    // If rejected → show reason box
    if (pickup.status === "rejected") {
      showRejected(pickup.adminMessage);
      return;
    }

    // Normal status update
    updateTracker(pickup.status);

  } catch (err) {
    console.error("Pickup load error:", err);
    showNoRequest();
  }
}

/* ============================================================
   SHOW NO REQUEST BOX
============================================================ */
function showNoRequest() {
  $("#noRequestBox").style.display = "block";
  $("#pickupTracker").style.display = "none";
  $("#pickupNote").textContent = "";
  $("#rejectedBox").innerHTML = "";
}

/* ============================================================
   SHOW REJECTED BOX
============================================================ */
function showRejected(reason) {
  $("#noRequestBox").style.display = "none";
  $("#pickupTracker").style.display = "none";

  $("#rejectedBox").innerHTML = `
    <div class="reject-message">
      <h3 style="color:#e84118;">Pickup Rejected ❌</h3>
      <p><b>Reason:</b> ${reason || "No reason provided"}</p>
    </div>
  `;
}

/* ============================================================
   UPDATE PICKUP TRACKER UI
============================================================ */
function updateTracker(status) {

  const map = { pending: "request" };
  const step = map[status] || status;

  const order = ["request", "accepted", "assigned", "completed"];
  const activeIndex = order.indexOf(step);

  order.forEach((stepKey, i) => {
    const el = document.getElementById(`step-${stepKey}`);
    const line = document.querySelectorAll(".active-line")[i - 1];

    el.classList.remove("active", "completed");

    if (i < activeIndex) el.classList.add("completed");
    if (i === activeIndex) el.classList.add("active");

    if (line) line.style.width = i <= activeIndex ? "100%" : "0";
  });

  updatePickupMessage(status);
}
function updatePickupMessage(status) {
  const messages = {
    pending: "Pickup request submitted.",
    accepted: "Pickup accepted. Waiting for agent assignment.",
    assigned: "Agent assigned. They will arrive soon.",
    completed: "Pickup completed successfully. Thank you for recycling!",
    rejected: "Your pickup was rejected."
  };

  document.getElementById("pickupStatusMessage").textContent = messages[status] || "";
}

/* ============================================================
   STATUS NOTES BELOW TRACKER
============================================================ */
function updateNote(status) {
  const notes = {
    pending: "Your pickup request was submitted.",
    accepted: "Pickup accepted. Waiting for agent assignment.",
    assigned: "Agent assigned. They will arrive soon.",
    completed: "Pickup completed successfully! Thank you for recycling ♻️",
    rejected: "Your pickup was rejected."
  };

  $("#pickupNote").textContent = notes[status] || "";
}

/* ============================================================
   ON PAGE LOAD
============================================================ */
document.addEventListener("DOMContentLoaded", loadPickupStatus);


/* ============================================================
   ISSUE REPORT MODAL
============================================================ */
$("#openReportIssue")?.addEventListener("click", () => {
  $("#issueModal").style.display = "flex";
});

$("#closeReportIssue")?.addEventListener("click", () => {
  $("#issueModal").style.display = "none";
});

/* Send support issue */
$("#submitIssue")?.addEventListener("click", async () => {
  const name = $("#issueName").value;
  const email = $("#issueEmail").value;
  const phone = $("#issuePhone").value;
  const msg = $("#issueMsg").value;

  if (!name || !email || !msg) {
    alert("Please fill required fields");
    return;
  }

  try {
    await fetch(`${API}/support`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, message: msg })
    });

    alert("Your issue has been submitted!");
    $("#issueModal").style.display = "none";

  } catch (err) {
    console.error("Support submit error:", err);
    alert("Failed to submit. Try again later.");
  }
});
function initRewardCharts() {
  const barCtx = document.getElementById("recycleBarChart");
  const donutCtx = document.getElementById("recycleDonutChart");

  if (!barCtx || !donutCtx) return;

  // Bar chart
  new Chart(barCtx, {
    type: "bar",
    data: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      datasets: [{
        data: [25, 35, 28, 40, 50],
        backgroundColor: "rgba(34,197,94,0.8)",
        borderRadius: 8,
        maxBarThickness: 34
      }]
    },
    options: {
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: "#e5e7eb" }, beginAtZero: true }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });

  // Donut chart
  new Chart(donutCtx, {
    type: "doughnut",
    data: {
      labels: ["Paper", "Plastic", "Glass", "Metal"],
      datasets: [{
        data: [40, 35, 10, 15],
        backgroundColor: ["#22c55e", "#4ade80", "#a7f3d0", "#86efac"],
        borderWidth: 2,
        borderColor: "#ffffff"
      }]
    },
    options: {
      cutout: "65%",
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
}
/* ============================================================
   LOAD DUMMY REWARD CHARTS
============================================================ */
function loadDummyRewardCharts() {

  const barCanvas = document.getElementById("dummyBarChart");
  const pieCanvas = document.getElementById("dummyPieChart");

  if (!barCanvas || !pieCanvas) {
    console.warn("Chart DOM not loaded yet.");
    return;
  }

  /* ===================== BAR CHART ===================== */
  new Chart(barCanvas, {
    type: "bar",
    data: {
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      datasets: [
        {
          label: "Waste Recycled (KG)",
          data: [5, 12, 25, 18, 30, 22],
          backgroundColor: "#16a34a",
          borderRadius: 10
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true },
      }
    }
  });

  /* ===================== PIE CHART ===================== */
  new Chart(pieCanvas, {
    type: "doughnut",
    data: {
      labels: ["Paper", "Plastic", "Metal", "Glass"],
      datasets: [
        {
          label: "Waste Type",
          data: [40, 25, 20, 15],
          backgroundColor: [
            "#16a34a",
            "#4ade80",
            "#86efac",
            "#bbf7d0"
          ],
          borderWidth: 2
        }
      ]
    },
    options: {
      cutout: "65%",
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
}

/* Call the charts when DOM loads */
document.addEventListener("DOMContentLoaded", loadDummyRewardCharts);
// Chat button
document.querySelector(".chat-btn")?.addEventListener("click", () => {
  alert("Live chat coming soon!");
});

// Email button
document.querySelector(".email-btn")?.addEventListener("click", () => {
  window.location.href = "mailto:support@greenbinconnect.com";
});
const topicsInfo = {
  "Managing Pickups":
    "Learn how to schedule, modify or cancel a pickup. Track your request in real-time under Pickup Status.",
  "Payment & Rewards":
    "Earn rewards for every pickup! Payments are processed instantly after completion.",
  "Recycling Guidelines":
    "We accept paper, plastic, metals, appliances, mobiles, e-waste and much more.",
  "App Troubleshooting":
    "If the app is slow or not loading, try clearing cache or updating to the latest version."
};

// Attach click events
document.querySelectorAll(".topic-item").forEach(item => {
  item.addEventListener("click", () => {
    const topic = item.innerText.trim();
    $("#topicDetails").classList.remove("hidden");
    $("#topicTitle").innerText = topic;
    $("#topicText").innerText = topicsInfo[topic] || "Information coming soon.";
  });
});
document.querySelectorAll(".faq-question").forEach(btn => {
  btn.addEventListener("click", () => {
    const answer = btn.nextElementSibling;

    // Close all other FAQ answers
    document.querySelectorAll(".faq-answer").forEach(a => {
      if (a !== answer) a.style.display = "none";
    });

    // Toggle selected
    answer.style.display =
      answer.style.display === "block" ? "none" : "block";
  });
});
// Set permanent default user if not already stored
/* ============================================================
   1. SET PERMANENT DEFAULT USER (ONLY IF NOT EXIST)
============================================================ */
if (!localStorage.getItem("user")) {
  localStorage.setItem("user", JSON.stringify({
    name: "Abel",
    email: "abel@gmail.com",
    phone: "",
    address: ""
  }));
}

/* Shortcut selector */
function qs(q) {
  return document.querySelector(q);
}

/* ============================================================
   2. LOAD USER INFO
============================================================ */
function loadAccountInfo() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  $("#accUserName").textContent = user.name;
  $("#accUserEmail").textContent = user.email;

  $("#accNameInput").value = user.name;
  $("#accEmailInput").value = user.email;
  $("#accPhoneInput").value = user.phone || "";
  $("#accAddressInput").value = user.address || "";
}

/* ============================================================
   3. SAVE USER INFO
============================================================ */
function saveAccountInfo() {
  let user = JSON.parse(localStorage.getItem("user") || "{}");

  user.name = $("#accNameInput").value.trim();
  user.email = $("#accEmailInput").value.trim();
  user.phone = $("#accPhoneInput").value.trim();
  user.address = $("#accAddressInput").value.trim();

  // Save to localStorage
  localStorage.setItem("user", JSON.stringify(user));

  // Update top display
  $("#accUserName").textContent = user.name;
  $("#accUserEmail").textContent = user.email;

  showSavedMessage();
}

/* ============================================================
   4. SHOW SUCCESS MESSAGE
============================================================ */
function showSavedMessage() {
  const box = $("#accMsgBox");
  box.textContent = "Saved successfully!";
  box.style.display = "block";

  // Trigger animation
  setTimeout(() => box.classList.add("show"), 10);

  // Hide after 1.6 sec
  setTimeout(() => {
    box.classList.remove("show");
    setTimeout(() => (box.style.display = "none"), 400);
  }, 1600);
}

/* ============================================================
   5. INIT LOAD + SAVE EVENT
============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  loadAccountInfo();
});

$("#accSaveBtn").addEventListener("click", saveAccountInfo);
/* ====================== LOAD PICKUP STATUS ====================== */
async function loadPickupStatus() {
  try {
    const token = localStorage.getItem("token");

    if (!token) {
      console.log("User not logged in.");
      return showNoRequest();
    }

    const res = await fetch(`${API}/pickups/user`, {
      headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();

    if (!data.success || !data.pickup) {
      return showNoRequest();
    }

    const pickup = data.pickup;

    $("#noRequestBox").style.display = "none";
    $("#pickupTracker").style.display = "flex";
    $("#rejectedBox").innerHTML = "";

    updatePickupTimeline(pickup.status);
    updatePickupNote(pickup.status);

    if (pickup.status === "rejected") {
      showRejected(pickup.adminMessage);
    }

  } catch (err) {
    console.error("Pickup status error:", err);
    showNoRequest();
  }
}

/* ====================== NO REQUEST ====================== */
function showNoRequest() {
  $("#noRequestBox").style.display = "block";
  $("#pickupTracker").style.display = "none";
  $("#rejectedBox").innerHTML = "";
}

/* ====================== UPDATE TIMELINE ====================== */
function updatePickupTimeline(status) {
  const steps = ["request", "accepted", "assigned", "completed"];

  steps.forEach((step, index) => {
    const stepEl = $(`#step-${step}`);
    const line = document.querySelectorAll(".active-line")[index - 1];

    stepEl.classList.remove("active", "completed");
    if (line) line.style.width = "0";

    const isDone = steps.indexOf(status) >= index;

    if (isDone) stepEl.classList.add("completed");
    if (status === step) stepEl.classList.add("active");

    if (line && isDone) line.style.width = "100%";
  });
}

/* ====================== STATUS NOTE ====================== */
function updatePickupNote(status) {
  const notes = {
    request: "Your request has been submitted.",
    accepted: "Pickup accepted. Waiting for agent assignment.",
    assigned: "Agent assigned. They will reach your location soon.",
    completed: "Your pickup is completed! Thank you for recycling.",
    rejected: "Your pickup was rejected."
  };

  $("#pickupNote").textContent = notes[status] || "";
}

/* ====================== REJECTED MESSAGE ====================== */
function showRejected(msg) {
  $("#pickupTracker").style.display = "none";

  $("#rejectedBox").innerHTML = `
    <div class="rejected-card">
      <b>Pickup Rejected ❌</b>
      <p>${msg || "No reason provided."}</p>
    </div>
  `;
}
$("#schedulePickupBtn").addEventListener("click", () => {
  window.location.href = "pickup-request.html";
});
async function loadPickupStatus() {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`${API}/pickups/user`, {
      headers: { Authorization: "Bearer " + token }
    });

    const data = await res.json();

    if (!data.success || !data.pickup) {
      // No request → show blurred tracker
      $("#noRequestBox").style.display = "block";
      $("#pickupTracker").style.display = "none";
      $("#rejectedBox").innerHTML = "";
      $("#blurTracker").style.display = "flex";
      return;
    }

    // If pickup exists → hide blur tracker
    $("#blurTracker").style.display = "none";
    $("#noRequestBox").style.display = "none";
    $("#pickupTracker").style.display = "flex";

    const pickup = data.pickup;

    updatePickupTimeline(pickup.status);
    updatePickupNote(pickup.status);

    if (pickup.status === "rejected") {
      showRejected(pickup.adminMessage);
    }

  } catch (err) {
    console.error("Pickup status load error:", err);
    showNoRequest();
  }
}
/* Load Logged User */
document.addEventListener("DOMContentLoaded", () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  document.getElementById("dashUserName").textContent = user.name || "User";
  document.getElementById("dashMiniName").textContent = user.name || "User";
  document.getElementById("dashMiniEmail").textContent = user.email || "email@example.com";
});

/* SEND MESSAGE */
/* SEND MESSAGE */
/* ================================
   USER MESSAGE SYSTEM
================================ */

const USER_MSG_API = `${API}/messages`;

/* Correct auth header */
function authHeaders() {
  return {
    "Authorization": "Bearer " + localStorage.getItem("token"),
    "Content-Type": "application/json"
  };
}

let userChat = [];

/* Load Chat */
async function loadUserChat() {
  const box = document.getElementById("userChatBox");
  if (!box) return;

  box.innerHTML = `<p class='loading'>Loading chat...</p>`;

  try {
    const res = await fetch(`${USER_MSG_API}/user/chat`, {
      headers: authHeaders()
    });

    const data = await res.json();

    if (!data.success || !data.chat) {
      box.innerHTML = `<p class="empty">No messages yet</p>`;
      return;
    }

    userChat = data.chat;
    renderUserChat();

  } catch (err) {
    console.error(err);
    box.innerHTML = `<p class="error">Failed to load chat</p>`;
  }
}

/* Render Messages */
function renderUserChat() {
  const box = document.getElementById("userChatBox");

  box.innerHTML = userChat
    .map(msg => `
      <div class="msg-item ${msg.isUser ? "msg-user" : "msg-admin"}">
        <p>${msg.text}</p>
        <small>${new Date(msg.createdAt).toLocaleTimeString()}</small>
      </div>
    `)
    .join("");

  box.scrollTop = box.scrollHeight;
}

/* SEND MESSAGE */
async function sendUserMessage() {
  const input = document.getElementById("userMsgInput");
  const text = input.value.trim();

  if (!text) return;

  try {
    const res = await fetch(`${USER_MSG_API}/send`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ text })
    });

    const data = await res.json();

    if (!data.success) {
      alert("Failed to send message");
      return;
    }

    input.value = "";
    loadUserChat(); // reload immediately

  } catch (err) {
    alert("Failed to send message");
  }
}

document.getElementById("userSendBtn")?.addEventListener("click", sendUserMessage);

document.getElementById("userMsgInput")?.addEventListener("keyup", e => {
  if (e.key === "Enter") sendUserMessage();
});

/* Auto load when user opens the messages tab */
/****************************************************
 * AUTO LOAD CHAT WHEN USER DASHBOARD OPENS
 ****************************************************/
window.addEventListener("DOMContentLoaded", () => {
  console.log("🔥 User Dashboard Loaded — Loading Chat...");
  loadUserChat();
});

/* HISTORY POPUP */
document.getElementById("historyBtn").onclick = () => {
  document.getElementById("historyPopup").classList.remove("hidden");
};
document.getElementById("closeHistoryPopup").onclick = () => {
  document.getElementById("historyPopup").classList.add("hidden");
};

/* LEARN MORE */
document.getElementById("learnMoreBanner").onclick = () => {
  document.getElementById("learnMorePopup").classList.remove("hidden");
};
document.getElementById("msgLearnBtn").onclick = () => {
  document.getElementById("learnMorePopup").classList.remove("hidden");
};
document.getElementById("closeLearnPopup").onclick = () => {
  document.getElementById("learnMorePopup").classList.add("hidden");
};
// After successful login
localStorage.setItem("token", data.token);
localStorage.setItem("user", JSON.stringify(data.user));

window.location.href = "user-dashboard.html"; 


