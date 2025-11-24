import React, { useEffect, useState } from "react";
import API from "../api";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      const res = await API.get("notifications/");
      setNotifications(res.data);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setError("❌ Failed to load notifications.");
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h2>🔔 Notifications</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      {notifications.length === 0 ? (
        <p style={{ color: "#777", marginTop: "20px" }}>No notifications yet.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, marginTop: "30px" }}>
          {notifications.map((n) => (
            <li
              key={n.id}
              style={{
                background: "#f0f0f0",
                margin: "10px auto",
                padding: "15px",
                borderRadius: "8px",
                width: "90%",
                maxWidth: "700px",
                textAlign: "left",
              }}
            >
              <strong>📩 {n.message}</strong>
              <br />
              <span style={{ fontSize: "0.9em", color: "#666" }}>
                {new Date(n.created_at).toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
