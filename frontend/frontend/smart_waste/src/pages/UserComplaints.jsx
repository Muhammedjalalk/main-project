// src/pages/UserComplaints.jsx
import React, { useState, useEffect } from "react";
import API from "../api";
import { Container, Card, Form, Button, Table, Spinner, Alert } from "react-bootstrap";
import { toast } from "react-toastify";

export default function UserComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // ✅ Fetch all complaints
  const fetchComplaints = async () => {
    try {
      const res = await API.get("complaints/");
      setComplaints(res.data);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      toast.error("Failed to load complaints");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // ✅ Submit new complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append("description", description);
    formData.append("location", location);
    formData.append("status", "Pending");
    if (photo) formData.append("photo", photo);

    try {
      await API.post("complaints/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Complaint submitted successfully!");
      setDescription("");
      setLocation("");
      setPhoto(null);
      fetchComplaints();
    } catch (error) {
      console.error("Error submitting complaint:", error);
      toast.error("Failed to submit complaint. Please check your login.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setLocation(`https://www.google.com/maps?q=${latitude},${longitude}`);
        },
        () => toast.warn("Unable to access your location.")
      );
    } else {
      toast.error("Geolocation not supported.");
    }
  };

  return (
    <Container className="mt-5">
      <Card className="shadow-lg p-4 rounded-4">
        <h3 className="text-center text-primary mb-4">📸 Submit Complaint</h3>

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label><strong>Location</strong></Form.Label>
            <div className="d-flex">
              <Form.Control
                type="text"
                placeholder="Enter or use current location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
              <Button
                variant="info"
                className="ms-2"
                onClick={getCurrentLocation}
              >
                📍 Use Location
              </Button>
            </div>
          </Form.Group>

          {/* Google Map Preview */}
          {location.includes("maps.google.com") && (
            <div className="mb-3">
              <iframe
                src={
                  location.replace(
                    "https://www.google.com/maps?q=",
                    "https://maps.google.com/maps?q="
                  ) + "&z=15&output=embed"
                }
                width="100%"
                height="250"
                className="rounded"
                loading="lazy"
                title="Map Preview"
              ></iframe>
            </div>
          )}

          <Form.Group className="mb-3">
            <Form.Label><strong>Description</strong></Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              placeholder="Describe the issue..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label><strong>Upload Photo</strong></Form.Label>
            <Form.Control
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files[0])}
            />
          </Form.Group>

          <div className="text-center">
            <Button
              variant="primary"
              type="submit"
              disabled={loading}
            >
              {loading ? "Submitting..." : "Submit Complaint"}
            </Button>
          </div>
        </Form>
      </Card>

      {/* Complaint List */}
      <Card className="mt-5 p-4 shadow rounded-4">
        <h4 className="text-center text-primary mb-3">🧾 Your Complaints</h4>

        {fetching ? (
          <div className="text-center mt-4">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : complaints.length === 0 ? (
          <Alert variant="secondary" className="text-center">
            No complaints submitted yet.
          </Alert>
        ) : (
          <Table striped bordered hover responsive>
            <thead className="table-primary">
              <tr>
                <th>ID</th>
                <th>Location</th>
                <th>Description</th>
                <th>Photo</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>
                    {c.location ? (
                      <a
                        href={c.location}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View on Map
                      </a>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td>{c.description}</td>
                  <td>
                    {c.photo ? (
                      <img
                        src={`http://127.0.0.1:8000${c.photo}`}
                        alt="complaint"
                        width="60"
                      />
                    ) : (
                      "No Photo"
                    )}
                  </td>
                  <td>{c.status}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </Container>
  );
}
