import React, { useEffect, useState } from "react";
import axios from "axios";

export default function UserRewards() {
  const [rewards, setRewards] = useState([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [message, setMessage] = useState("");

  // ✅ Get username or token (for now from localStorage)
  const username = localStorage.getItem("username"); // or use user ID if you store it

  // ✅ Fetch user's rewards
  const fetchRewards = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/rewards/");
      // Only show rewards for the logged-in user
      const userRewards = res.data.filter(
        (r) => r.user?.username === username
      );
      setRewards(userRewards);
      const total = userRewards.reduce((sum, r) => sum + r.points, 0);
      setTotalPoints(total);
    } catch (error) {
      console.error("Error fetching rewards:", error);
      setMessage("❌ Failed to load your rewards.");
    }
  };

  useEffect(() => {
    fetchRewards();
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>🏆 My Rewards</h2>

      {message && <p style={{ color: "red" }}>{message}</p>}

      <div
        style={{
          backgroundColor: "#4caf50",
          color: "white",
          padding: "15px",
          borderRadius: "10px",
          width: "250px",
          margin: "20px auto",
          fontSize: "18px",
        }}
      >
        Total Points: <strong>{totalPoints}</strong>
      </div>

      <table
        style={{
          margin: "20px auto",
          borderCollapse: "collapse",
          width: "90%",
          maxWidth: "850px",
        }}
      >
        <thead>
          <tr style={{ background: "#ddd" }}>
            <th style={{ border: "1px solid #ccc", padding: "10px" }}>Points</th>
            <th style={{ border: "1px solid #ccc", padding: "10px" }}>Reason</th>
            <th style={{ border: "1px solid #ccc", padding: "10px" }}>Date</th>
          </tr>
        </thead>
        <tbody>
          {rewards.length > 0 ? (
            rewards.map((r) => (
              <tr key={r.id}>
                <td
                  style={{
                    border: "1px solid #ccc",
                    padding: "8px",
                    color: "#4caf50",
                    fontWeight: "bold",
                  }}
                >
                  {r.points}
                </td>
                <td style={{ border: "1px solid #ccc", padding: "8px" }}>
                  {r.reason}
                </td>
                <td style={{ border: "1px solid #ccc", padding: "8px" }}>
                  {new Date(r.created_at).toLocaleString()}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" style={{ padding: "15px", color: "#777" }}>
                No rewards earned yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
