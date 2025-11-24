import React from "react";
import { useNavigate } from "react-router-dom";

export default function DashboardContent() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h3>Welcome to your Dashboard</h3>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "20px",
          marginTop: "30px",
        }}
      >
        {/* 🚛 Waste Pickup */}
        <div
          onClick={() => navigate("/admin/pickups")}
          style={cardStyle}
        >
          <h4>🚛 Waste Pickup</h4>
          <p>Request or view your waste collection.</p>
        </div>

        {/* 🧾 Complaints */}
        <div
          onClick={() => navigate("/admin/complaints")}
          style={cardStyle}
        >
          <h4>🧾 Complaints</h4>
          <p>Submit and track complaints easily.</p>
        </div>

        {/* 🏅 Rewards */}
        <div
          onClick={() => navigate("/admin/rewards")}
          style={cardStyle}
        >
          <h4>🏅 Rewards</h4>
          <p>View your earned reward points.</p>
        </div>

        {/* 🔔 Notifications (✅ NEW SECTION) */}
        <div
          onClick={() => navigate("/admin/notifications")}
          style={cardStyle}
        >
          <h4>🔔 Notifications</h4>
          <p>Send or view notifications.</p>
        </div>
      </div>
    </div>
  );
}

// 💅 Reusable style for all cards
const cardStyle = {
  background: "#f5f5f5",
  padding: "20px",
  borderRadius: "10px",
  width: "200px",
  cursor: "pointer",
  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  transition: "transform 0.2s ease-in-out",
  textAlign: "center",
  border: "1px solid #ddd",
};
