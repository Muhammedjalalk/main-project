import React, { useEffect, useState } from "react";
import { Card, Button, Form, Spinner } from "react-bootstrap";
import API from "../api";   // ✅ most likely correct path

import { toast } from "react-toastify";

export default function PickerAssignedComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [formData, setFormData] = useState({
    before_photo: null,
    after_photo: null,
    location: "",
    description: "",
  });

  // ✅ Fetch assigned complaints for this picker
  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.get("assigned-complaints/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComplaints(res.data);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      toast.error("Failed to load assigned complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // ✅ Handle form field change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  // ✅ Submit verification details to admin
  const handleSubmit = async (complaintId) => {
    if (!formData.before_photo || !formData.after_photo) {
      toast.warning("Please upload both before and after photos.");
      return;
    }

    const data = new FormData();
    data.append("before_photo", formData.before_photo);
    data.append("after_photo", formData.after_photo);
    data.append("location", formData.location);
    data.append("description", formData.description);

    setUploading(true);
    try {
      const token = localStorage.getItem("token");
      await API.post(`verify-complaint/${complaintId}/`, data, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });
      toast.success("Complaint verified and sent to admin!");
      fetchComplaints(); // refresh list
      setSelectedComplaint(null);
      setFormData({ before_photo: null, after_photo: null, location: "", description: "" });
    } catch (error) {
      console.error("Error submitting verification:", error);
      toast.error("Failed to send verification");
    } finally {
      setUploading(false);
    }
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="success" />
      </div>
    );

  return (
    <div className="container mt-4">
      <h3 className="text-success mb-4 fw-bold text-center">
        🧾 Assigned Complaints
      </h3>

      {complaints.length === 0 ? (
        <p className="text-muted text-center">No assigned complaints yet.</p>
      ) : (
        complaints.map((complaint) => (
          <Card
            key={complaint.id}
            className="mb-3 shadow-sm border-0 rounded-4"
            style={{ backgroundColor: "#f9fdf9" }}
          >
            <Card.Body>
              <Card.Title className="fw-bold">{complaint.title}</Card.Title>
              <Card.Text>
                <strong>Description:</strong> {complaint.description}
                <br />
                <strong>Location:</strong> {complaint.location}
              </Card.Text>

              {selectedComplaint === complaint.id ? (
                <>
                  <Form.Group className="mb-2">
                    <Form.Label>Before Photo</Form.Label>
                    <Form.Control
                      type="file"
                      name="before_photo"
                      onChange={handleChange}
                      accept="image/*"
                    />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label>After Photo</Form.Label>
                    <Form.Control
                      type="file"
                      name="after_photo"
                      onChange={handleChange}
                      accept="image/*"
                    />
                  </Form.Group>
                  <Form.Group className="mb-2">
                    <Form.Label>Location</Form.Label>
                    <Form.Control
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Enter location..."
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Enter work details..."
                    />
                  </Form.Group>
                  <Button
                    variant="success"
                    onClick={() => handleSubmit(complaint.id)}
                    disabled={uploading}
                  >
                    {uploading ? "Submitting..." : "Submit Verification"}
                  </Button>
                </>
              ) : (
                <Button
                  variant="outline-success"
                  onClick={() => setSelectedComplaint(complaint.id)}
                >
                  Verify Complaint
                </Button>
              )}
            </Card.Body>
          </Card>
        ))
      )}
    </div>
  );
}
