import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import PickupRequests from "./pages/PickupRequests.jsx";
import PriceList from "./pages/PriceList.jsx";

function RequireAuth({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/" element={<AdminLogin />} />

      {/* Protected routes */}
      <Route
        path="/admin/*"
        element={
          <RequireAuth>
            <AdminDashboard />
          </RequireAuth>
        }
      >
        <Route index element={<h3 style={{ padding: 20 }}>Welcome Admin!</h3>} />
        <Route path="pickups" element={<PickupRequests />} />
        <Route path="prices" element={<PriceList />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
