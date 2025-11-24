import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ProtectedRoute from "./components/ProtectedRoute";
import "bootstrap/dist/css/bootstrap.min.css";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import SuggestArea from "./pages/SuggestArea";
import PickerAssignedAreas from "./pages/PickerAssignedAreas";
import UserAreaSuggestions from "./pages/UserAreaSuggestions";






// Admin
import AdminPanel from "./pages/AdminPanel";

// Shared Complaint Form
import ComplaintForm from "./components/ComplaintForm";


// Picker Pages
import PickerDashboard from "./pages/PickerDashboard";
import PickerComplaints from "./pages/PickerComplaints";
import PickerPickups from "./pages/PickerPickups";
import PickerRewards from "./pages/PickerRewards";
import PickerNotifications from "./pages/PickerNotifications";

// User Pages
import UserDashboard from "./pages/UserDashboard";
import UserComplaints from "./pages/UserComplaints";
import UserPickups from "./pages/UserPickups";
import UserRewards from "./pages/UserRewards";
import UserNotifications from "./pages/UserNotifications";
import PickerAssignedComplaints from "./pages/PickerAssignedComplaints";

// ✅ Main render
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin/dashboard" element={<AdminPanel />} />
        <Route path="/picker/assigned-complaints" element={<PickerAssignedComplaints />} />
        <Route path="/user/suggest-area" element={<SuggestArea />} />
        <Route path="/picker/assigned-areas" element={<PickerAssignedAreas />} />
        <Route path="/user/area-suggestions" element={<UserAreaSuggestions />} />
 


        {/* Shared complaint form (optional direct route) */}
        <Route path="/picker/complaints" element={<ComplaintForm />} />
        <Route path="/user/complaints" element={<ComplaintForm />} />

        {/* Picker routes */}
        <Route
          path="/picker/dashboard"
          element={
            <ProtectedRoute allowedRoles={["picker"]}>
              <PickerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/picker/complaints"
          element={
            <ProtectedRoute allowedRoles={["picker"]}>
              <PickerComplaints />
            </ProtectedRoute>
          }
        />
        <Route
          path="/picker/pickups"
          element={
            <ProtectedRoute allowedRoles={["picker"]}>
              <PickerPickups />
            </ProtectedRoute>
          }
        />
        <Route
          path="/picker/rewards"
          element={
            <ProtectedRoute allowedRoles={["picker"]}>
              <PickerRewards />
            </ProtectedRoute>
          }
        />
        <Route
          path="/picker/notifications"
          element={
            <ProtectedRoute allowedRoles={["picker"]}>
              <PickerNotifications />
            </ProtectedRoute>
          }
        />

        {/* User routes */}
        <Route
          path="/user/dashboard"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/complaints"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserComplaints />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/pickups"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserPickups />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/rewards"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserRewards />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/notifications"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserNotifications />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* ✅ Toast container inside BrowserRouter */}
      <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  </React.StrictMode>
);
