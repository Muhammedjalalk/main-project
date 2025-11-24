import React, { useState } from "react";

export default function WastePickup() {
  const [area, setArea] = useState("");
  const [date, setDate] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Pickup requested for ${area} on ${date}`);
    setArea("");
    setDate("");
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>🚛 Waste Pickup Request</h2>
      <form onSubmit={handleSubmit} style={{ display: "inline-block", marginTop: "20px" }}>
        <div>
          <label>Area:</label>
          <br />
          <input
            type="text"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            required
            style={{ padding: "8px", marginTop: "5px" }}
          />
        </div>
        <div style={{ marginTop: "10px" }}>
          <label>Date:</label>
          <br />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            style={{ padding: "8px", marginTop: "5px" }}
          />
        </div>
        <button
          type="submit"
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            backgroundColor: "#4caf50",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Request Pickup
        </button>
      </form>
    </div>
  );
}
