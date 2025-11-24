import React, { useEffect, useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function AdminPanel() {
  const navigate = useNavigate();
  const [role, setRole] = useState("");
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const userRole = localStorage.getItem("role");
    if (userRole !== "admin") {
      alert("Access denied! Admins only.");
      navigate("/login");
    }
  }, [navigate]);

  // ✅ Fetch users when role changes
  useEffect(() => {
    if (!role) {
      setUsers([]);
      return;
    }

    const fetchUsers = async () => {
      try {
        const res = await API.get(`users-by-role/?role=${role}`);
        setUsers(res.data);
      } catch (err) {
        console.error("Error fetching users:", err);
        setError("Failed to load users.");
      }
    };

    fetchUsers();
  }, [role]);

  return (
    <div
      style={{
        maxWidth: "550px",
        margin: "60px auto",
        background: "#fafafa",
        padding: "30px",
        borderRadius: "10px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}
    >
      <h2 style={{ textAlign: "center" }}>👑 Admin Panel</h2>
      <p style={{ textAlign: "center", color: "#555" }}>
        Select a role, then choose a user from that role
      </p>

      {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}

      {/* Role dropdown */}
      <label style={{ fontWeight: "bold" }}>Select Role:</label>
      <select
        value={role}
        onChange={(e) => setRole(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          borderRadius: "8px",
          border: "1px solid #ccc",
          marginBottom: "20px",
        }}
      >
        <option value="">-- Choose Role --</option>
        <option value="picker">Picker</option>
        <option value="user">User</option>
      </select>

      {/* User dropdown */}
      <label style={{ fontWeight: "bold" }}>Select {role || "User"}:</label>
      <select
        value={selectedUser}
        onChange={(e) => setSelectedUser(e.target.value)}
        disabled={!role}
        style={{
          width: "100%",
          padding: "10px",
          borderRadius: "8px",
          border: "1px solid #ccc",
          marginBottom: "20px",
        }}
      >
        <option value="">-- Choose --</option>
        {users.length > 0 ? (
          users.map((u) => (
            <option key={u.id} value={u.user.username}>
              {u.user.username}
            </option>
          ))
        ) : (
          <option disabled>
            {role ? "No users found" : "Select a role first"}
          </option>
        )}
      </select>

      <button
        onClick={() => {
          if (!selectedUser) alert("Please select a user first!");
          else alert(`✅ Selected ${role}: ${selectedUser}`);
        }}
        style={{
          width: "100%",
          padding: "10px",
          backgroundColor: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
        }}
      >
        Confirm Selection
      </button>
    </div>
  );
}
