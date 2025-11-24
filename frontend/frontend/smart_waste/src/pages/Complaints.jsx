import React, { useState } from "react";

export default function Complaints() {
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setPhoto(file);

    // ✅ Show preview image
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!location || !description) {
      alert("Please fill in all fields!");
      return;
    }

    alert(`Complaint submitted for ${location} - ${description}`);
    setLocation("");
    setDescription("");
    setPhoto(null);
    setPreview(null);
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>📸 Submit a Complaint</h2>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "inline-block",
          backgroundColor: "#f8f8f8",
          padding: "20px",
          borderRadius: "12px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
          width: "350px",
          marginTop: "20px",
        }}
      >
        <div>
          <label>Location:</label>
          <br />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            style={{ width: "100%", padding: "8px", marginTop: "5px" }}
          />
        </div>

        <div style={{ marginTop: "10px" }}>
          <label>Description:</label>
          <br />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
            required
            style={{ width: "100%", padding: "8px", marginTop: "5px" }}
          />
        </div>

        <div style={{ marginTop: "10px" }}>
          <label>Upload Photo (optional):</label>
          <br />
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ marginTop: "5px" }}
          />
        </div>

        {preview && (
          <div style={{ marginTop: "15px" }}>
            <img
              src={preview}
              alt="Preview"
              style={{ width: "100%", borderRadius: "8px" }}
            />
          </div>
        )}

        <button
          type="submit"
          style={{
            marginTop: "20px",
            padding: "10px 20px",
            backgroundColor: "#4caf50",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Submit Complaint
        </button>
      </form>
    </div>
  );
}
