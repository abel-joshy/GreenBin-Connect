/*  
=======================================================
                 ELEMENT REFERENCES
=======================================================
*/
const menuBtn = document.getElementById("menuBtn");
const notifBtn = document.getElementById("notifBtn");
const notifDropdown = document.getElementById("notifDropdown");

const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

const signInBtn = document.getElementById("signInBtn");
const accountIcon = document.getElementById("accountIcon");

const sidebarUsername = document.getElementById("sidebarUsername");
const hamburgerUsername = document.getElementById("hamburgerUsername");
const logoutBtn = document.getElementById("logoutBtn");

const profileBtn = document.getElementById("profileBtn");



/*  
=======================================================
       REDIRECT PICKUP REQ – REQUIRE LOGIN
=======================================================
*/
function goToPickup() {
  const token = localStorage.getItem("token");

  if (!token || token === "" || token === "null") {
    window.location.href = "signin.html";
  } else {
    window.location.href = "pickup-request.html";
  }
}



/*  
=======================================================
                 SIDEBAR OPEN/CLOSE
=======================================================
*/
function openSidebar() {
  sidebar.classList.add("active");
  overlay.classList.add("active");
}

function closeSidebar() {
  sidebar.classList.remove("active");
  overlay.classList.remove("active");
}

if (menuBtn) menuBtn.addEventListener("click", openSidebar);
if (accountIcon) accountIcon.addEventListener("click", openSidebar);
if (overlay) overlay.addEventListener("click", closeSidebar);



/*  
=======================================================
                     NOTIFICATIONS
=======================================================
*/
const notifCount = document.querySelector(".notif-badge");

document.addEventListener("DOMContentLoaded", loadNotifications);

async function loadNotifications() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return;

  try {
    const res = await fetch(`http://localhost:5000/api/notifications/${user._id}`);
    const notes = await res.json();

    let unseen = notes.filter(n => !n.seen).length;

    notifCount.textContent = unseen;
    notifCount.style.display = unseen > 0 ? "flex" : "none";

    notifDropdown.innerHTML = `
      <p><b>Messages</b></p><hr>
      ${notes.slice(0, 5).map(n => `<p>${n.message}</p>`).join("")}
    `;
  } catch (err) {
    console.log("Notifications Load Error");
  }
}

if (notifBtn) {
  notifBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    notifDropdown.style.display =
      notifDropdown.style.display === "block" ? "none" : "block";
  });
}

document.addEventListener("click", () => {
  notifDropdown.style.display = "none";
});



/*  
=======================================================
                     LOGIN SYSTEM
=======================================================
*/
function updateLoggedInUI(user) {
  if (signInBtn) signInBtn.style.display = "none";
  if (accountIcon) accountIcon.style.display = "flex";

  if (sidebarUsername) sidebarUsername.textContent = user.name;
  if (hamburgerUsername) hamburgerUsername.textContent = user.name;

  if (logoutBtn) logoutBtn.style.display = "block";
}

function updateLoggedOutUI() {
  if (signInBtn) signInBtn.style.display = "inline-block";
  if (accountIcon) accountIcon.style.display = "none";

  if (sidebarUsername) sidebarUsername.textContent = "Guest";
  if (hamburgerUsername) hamburgerUsername.textContent = "Guest";

  if (logoutBtn) logoutBtn.style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
  const savedUser = localStorage.getItem("user");

  if (savedUser) {
    try {
      const user = JSON.parse(savedUser);
      updateLoggedInUI(user);
    } catch {
      updateLoggedOutUI();
    }
  } else {
    updateLoggedOutUI();
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("user");
      localStorage.removeItem("token");

      updateLoggedOutUI();
      closeSidebar();

      alert("👋 Logged out!");
    });
  }
});



/*  
=======================================================
            ⭐ PROFILE BUTTON NAVIGATION
=======================================================
*/
const sidebarProfileBtn = document.getElementById("sidebarProfileBtn");

if (sidebarProfileBtn) {
  sidebarProfileBtn.addEventListener("click", () => {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      window.location.href = "signin.html";
      return;
    }

    if (user.role === "admin") window.location.href = "admin-dashboard.html";
    else window.location.href = "user-dashboard.html";
  });
}



/*  
=======================================================
                CHATBOT
=======================================================
*/
// =====================
// ELEMENTS
// =====================
const chatToggle = document.getElementById("chatToggle");
const chatWindow = document.getElementById("chatWindow");
const sendBtn = document.getElementById("sendBtn");
const userInput = document.getElementById("userInput");
const chatBody = document.getElementById("chatBody");
const suggestionButtons = document.querySelectorAll("#chatSuggestions button");

// =====================
// BOT REPLIES
// =====================
const botReplies = {
  "what is greenbin connect": "🌿 GreenBin Connect is an eco-friendly scrap and waste collection service.",
  "how to book a pickup": "📦 Click the 'Book Pickup' button on the homepage or sidebar!",
  "what items do you collect": "♻️ We collect plastics, metal, cardboard, paper, e-waste and more.",
  "hello": "👋 Hello! How can I help you?",
  "hi": "👋 Hi! What do you need?",
  "bye": "Goodbye! 👋",
  "thank you": "😊 You're welcome!",
  "price": "💰 Prices vary by material. Our team will confirm during pickup.",
  "contact": "📞 Contact us using the form or WhatsApp.",
  "where is my pickup": "🛺 Check your dashboard under 'Pickup Status'."
};

// =====================
// GET BOT'S RESPONSE
// =====================
function getBotReply(text) {
  const msg = text.toLowerCase().trim();

  // Exact match
  if (botReplies[msg]) return botReplies[msg];

  // Partial match
  for (let key in botReplies) {
    if (msg.includes(key)) return botReplies[key];
  }

  return "🤖 I didn't understand that. Try something else!";
}

// =====================
// TOGGLE CHAT WINDOW
// =====================
if (chatToggle) {
  chatToggle.addEventListener("click", () => {
    chatWindow.classList.toggle("open");
  });
}

// =====================
// SEND MESSAGE (Button or Enter)
// =====================
if (sendBtn) {
  sendBtn.addEventListener("click", () => sendMessage());
}

if (userInput) {
  userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });
}

// =====================
// MAIN SEND MESSAGE FUNCTION
// =====================
function sendMessage(customText = null) {
  const text = customText || userInput.value.trim();
  if (!text) return;

  appendMessage("You", text, "user");
  userInput.value = "";

  setTimeout(() => {
    const reply = getBotReply(text);
    appendMessage("Bot", reply, "bot");
  }, 450);
}

// =====================
// APPEND CHAT MESSAGE
// =====================
function appendMessage(sender, text, type) {
  const div = document.createElement("div");
  div.classList.add("message", type);
  div.innerHTML = `<strong>${sender}:</strong> ${text}`;

  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;
}

// =====================
// SUGGESTION BUTTON CLICKS
// =====================
suggestionButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const text = btn.innerText;  // get button text
    sendMessage(text);           // send as user message
  });
});

// Close chat when clicking outside
document.addEventListener("click", function (event) {
  const isClickInsideChat = chatWindow.contains(event.target);
  const isChatButton = chatToggle.contains(event.target);

  // If clicked outside both → close chat
  if (!isClickInsideChat && !isChatButton) {
    chatWindow.classList.remove("open");
  }
});

/*  
=======================================================
                    ANIMATIONS
=======================================================
*/
const animatedEls = document.querySelectorAll("[data-animate]");
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("animate");
      observer.unobserve(entry.target);
    }
  });
});
animatedEls.forEach((el) => observer.observe(el));



/*  
=======================================================
         CONTACT FORM
=======================================================
*/
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const responseMsg = document.getElementById("responseMsg");

    const payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      message: document.getElementById("message").value.trim(),
    };

    try {
      const res = await fetch("http://localhost:5000/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        responseMsg.textContent = "✅ Message sent successfully!";
        responseMsg.style.color = "green";
        form.reset();
      } else {
        responseMsg.textContent = "⚠️ " + (data.error || "Failed to send.");
        responseMsg.style.color = "red";
      }
    } catch (err) {
      console.error("CONTACT FORM ERROR:", err);
      responseMsg.textContent = "⚠️ Server error. Please try again.";
      responseMsg.style.color = "red";
    }
  });
});


/*  
=======================================================
                SMOOTH SCROLL
=======================================================
*/
document.querySelectorAll("a[data-scroll]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const target = link.getAttribute("data-scroll");
    const section = document.getElementById(target);

    if (section) section.scrollIntoView({ behavior: "smooth" });
  });
});
