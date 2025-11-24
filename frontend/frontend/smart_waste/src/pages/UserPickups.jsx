import React, { useState, useEffect } from "react";
import API from "../api"; // ✅ Import your configured axios instance

export default function UserPickups() {
  const [pickups, setPickups] = useState([]);
  const [form, setForm] = useState({
    waste_type: "",
    area: "",
    date: "",
    payment_method: "online",
  });
  const [alert, setAlert] = useState("");

  // ✅ Fetch pickups (only for logged-in user)
  const fetchPickups = async () => {
    try {
      const res = await API.get("wastepickups/"); // ✅ token automatically added
      setPickups(res.data);
    } catch (error) {
      console.error("Error fetching pickups:", error);
      if (error.response?.status === 401) {
        setAlert("⚠️ Please log in again. Session expired.");
      }
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  // ✅ Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("wastepickups/", {
        ...form,
        status: "Pending",
      });
      setAlert("✅ Pickup request submitted successfully!");
      setForm({ waste_type: "", area: "", date: "", payment_method: "online" });
      fetchPickups();
    } catch (error) {
      console.error("Error submitting pickup:", error);
      if (error.response?.status === 401) {
        setAlert("❌ Please log in again.");
      } else {
        setAlert("❌ Failed to submit request.");
      }
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h2>🗑️ Request Waste Pickup</h2>
      {alert && <p style={{ color: alert.includes("❌") ? "red" : "green" }}>{alert}</p>}

      <form
        onSubmit={handleSubmit}
        style={{
          margin: "20px auto",
          padding: "20px",
          width: "80%",
          maxWidth: "600px",
          background: "#f8f8f8",
          borderRadius: "10px",
        }}
      >
        <select
          name="waste_type"
          value={form.waste_type}
          onChange={handleChange}
          required
          style={inputStyle}
        >
          <option value="">Select Waste Type</option>
          <option value="organic">Organic</option>
          <option value="plastic">Plastic</option>
          <option value="ewaste">E-Waste</option>
          <option value="hazardous">Hazardous</option>
        </select>

        <input
          type="text"
          name="area"
          placeholder="Enter your area"
          value={form.area}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <select
          name="payment_method"
          value={form.payment_method}
          onChange={handleChange}
          style={inputStyle}
        >
          <option value="online">Online</option>
          <option value="offline">Offline</option>
        </select>

        <button type="submit" style={btnStyle}>
          Submit Request
        </button>
      </form>

      <h3 style={{ marginTop: "40px" }}>📋 Your Pickup Requests</h3>

      <table
        style={{
          margin: "20px auto",
          borderCollapse: "collapse",
          width: "90%",
          maxWidth: "800px",
        }}
      >
        <thead>
          <tr style={{ background: "#e0e0e0" }}>
            <th style={thStyle}>Area</th>
            <th style={thStyle}>Waste Type</th>
            <th style={thStyle}>Date</th>
            <th style={thStyle}>Payment</th>
            <th style={thStyle}>Status</th>
          </tr>
        </thead>
        <tbody>
          {pickups.length > 0 ? (
            pickups.map((p) => (
              <tr key={p.id}>
                <td style={tdStyle}>{p.area}</td>
                <td style={tdStyle}>{p.waste_type}</td>
                <td style={tdStyle}>{p.date}</td>
                <td style={tdStyle}>{p.payment_method}</td>
                <td style={tdStyle}>{p.status}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" style={{ padding: "20px", color: "#777" }}>
                No pickup requests yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const inputStyle = {
  width: "95%",
  padding: "10px",
  margin: "10px 0",
  borderRadius: "6px",
  border: "1px solid #ccc",
};

const btnStyle = {
  backgroundColor: "#3e8e41",
  color: "white",
  padding: "10px 20px",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};

const thStyle = {
  border: "1px solid #ccc",
  padding: "10px",
};

const tdStyle = {
  border: "1px solid #ccc",
  padding: "8px",
};
