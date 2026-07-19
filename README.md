# ♻️ GreenBin Connect

GreenBin Connect is a full-stack MERN application that simplifies waste and scrap collection by connecting users with recycling services. Users can schedule pickups, view price lists, contact support, and manage their accounts through a user-friendly web interface.

---

## 🚀 Features

### 👤 User
- User Registration & Login (JWT Authentication)
- Secure User Authentication
- Schedule Scrap Pickup
- View Scrap Price List
- Contact Support
- User Dashboard
- Notifications
- AI Chatbot Assistant

### 👨‍💼 Admin
- Admin Login
- Admin Dashboard
- Manage Pickup Requests
- Manage Users
- Update Price List
- View Contact Messages
- Monitor Notifications

---

## 🛠 Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript
- Vite

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas
- Mongoose

### Authentication
- JWT (JSON Web Token)
- bcryptjs

### Cloud & DevOps
- Docker
- Docker Compose
- Git
- GitHub
- GitHub Actions (CI)
- Nginx
- AWS EC2 (Deployment)

---

## 📂 Project Structure

```
GreenBin-Connect/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── Dockerfile
│   └── nginx.conf
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── Dockerfile
│
├── .github/
│   └── workflows/
│       └── greenbin-ci.yml
│
├── docker-compose.yml
├── README.md
└── package.json
```

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/GreenBin-Connect.git
```

```bash
cd GreenBin-Connect
```

---

## Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
```

Run backend:

```bash
npm run dev
```

---

## Frontend Setup

```bash
cd frontend
npm install
```

Run frontend:

```bash
npm run dev
```

Frontend:

```
http://localhost:5173
```

Backend:

```
http://localhost:5000
```

---

# 🐳 Docker

Build and start containers:

```bash
docker compose up --build
```

Run in background:

```bash
docker compose up -d
```

Stop containers:

```bash
docker compose down
```

---

# 🔄 CI Pipeline

GitHub Actions automatically:

- Checkout repository
- Build Docker images
- Login to Docker Hub
- Push Backend Image
- Push Frontend Image

---

# ☁️ Deployment

The project is deployment-ready for:

- AWS EC2
- Docker
- Docker Compose
- Nginx

Deployment workflow:

```
Git Push
      ↓
GitHub
      ↓
GitHub Actions
      ↓
Docker Build
      ↓
Docker Hub
      ↓
AWS EC2
      ↓
Docker Compose
```

---

# 📦 API Modules

- Authentication
- Users
- Admin
- Pickup Requests
- Price List
- Contact
- Notifications

---

# 🔐 Authentication

- JWT Authentication
- Password Hashing using bcryptjs
- Protected Routes
- Role-Based Access (User/Admin)

---

# 📸 Screenshots

### Home Page

_Add screenshot here_

### Sign In

_Add screenshot here_

### Pickup Request

_Add screenshot here_

### User Dashboard

_Add screenshot here_

### Admin Dashboard

_Add screenshot here_

---

# 🎯 Future Improvements

- Email Notifications
- Payment Gateway
- Google Maps Integration
- Live Pickup Tracking
- Mobile Application
- AI-powered Waste Classification

---

# 👨‍💻 Author

**Abel Joshy**

- GitHub: https://github.com/abel-joshy
- LinkedIn: https://www.linkedin.com/in/abel-joshy

---

# ⭐ Support

If you found this project helpful, please consider giving it a ⭐ on GitHub.

---

## 📄 License

This project is licensed under the MIT License.