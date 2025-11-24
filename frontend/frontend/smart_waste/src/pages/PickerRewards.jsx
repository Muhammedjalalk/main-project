import React, { useEffect, useState } from "react";
import API from "../api";

export default function PickerRewards() {
  const [rewards, setRewards] = useState([]);
  const [error, setError] = useState("");
  const [totalPoints, setTotalPoints] = useState(0);

  // ✅ Fetch rewards for picker
  const fetchRewards = async () => {
    try {
      const res = await API.get("rewardhistory/");
      setRewards(res.data);

      // ✅ Calculate total points
      const total = res.data.reduce((sum, r) => sum + (r.points || 0), 0);
      setTotalPoints(total);
    } catch (error) {
      console.error("Error fetching rewards:", error);
      setError("❌ Failed to load rewards.");
    }
  };

  useEffect(() => {
    fetchRewards();
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h2>🏆 My Rewards</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <h3 style={{ color: "green", marginTop: "10px" }}>
        🌟 Total Reward Points: <strong>{totalPoints}</strong>
      </h3>

      <table
        style={{
          margin: "30px auto",
          borderCollapse: "collapse",
          width: "90%",
          maxWidth: "800px",
        }}
      >
        <thead>
          <tr style={{ background: "#e0e0e0" }}>
            <th style={thStyle}>Points</th>
            <th style={thStyle}>Reason</th>
            <th style={thStyle}>Date</th>
          </tr>
        </thead>
        <tbody>
          {rewards.length > 0 ? (
            rewards.map((r) => (
              <tr key={r.id}>
                <td style={tdStyle}>{r.points}</td>
                <td style={tdStyle}>{r.reason}</td>
                <td style={tdStyle}>
                  {new Date(r.created_at).toLocaleString()}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" style={{ padding: "20px", color: "#777" }}>
                No rewards yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const thStyle = {
  border: "1px solid #ccc",
  padding: "10px",
};

const tdStyle = {
  border: "1px solid #ccc",
  padding: "8px",
};
