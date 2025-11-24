import React, { useState } from "react";
import { Form, Button, Container, Card, Spinner, Alert } from "react-bootstrap";
import { toast } from "react-toastify";
import API from "../api";

export default function ComplaintForm() {
  const [title, setTitle] = useState("");
  const [photo, setPhoto] = useState(null);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // 📍 Capture user's current GPS location
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLatitude(latitude);
        setLongitude(longitude);
        setLocation(`Lat: ${latitude}, Lng: ${longitude}`);
        toast.success("Location captured successfully!");
      },
      () => toast.error("Failed to get location. Please enable GPS.")
    );
  };

  // 📨 Handle complaint submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !photo || !description || !location) {
      toast.warn("Please fill in all required fields.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("image", photo);
    formData.append("description", description);
    formData.append("location", location);
    if (latitude) formData.append("latitude", latitude);
    if (longitude) formData.append("longitude", longitude);

    try {
      setLoading(true);
      await API.post("/user-complaints/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Complaint submitted successfully!");
      setSubmitted(true);
      setTitle("");
      setPhoto(null);
      setDescription("");
      setLocation("");
      setLatitude("");
      setLongitude("");
    } catch (error) {
      console.error("❌ Complaint submission failed:", error.response?.data || error);
      toast.error("Failed to submit complaint. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  // 🆕 Reset form
  const handleNewComplaint = () => {
    setSubmitted(false);
  };

  return (
    <Container className="mt-5">
      <Card className="shadow-lg border-0 rounded-4 overflow-hidden">
        <div
          className="text-white text-center py-3"
          style={{
            background: "linear-gradient(90deg, #2e7d32, #66bb6a)",
          }}
        >
          <h3 className="fw-bold mb-0">🌿 Submit a Complaint</h3>
        </div>

        <Card.Body
          className="p-4"
          style={{ backgroundColor: "#f9fff9", borderTop: "2px solid #a5d6a7" }}
        >
          {!submitted ? (
            <>
              <Form onSubmit={handleSubmit}>
                {/* Complaint Title */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold text-success">
                    Complaint Title
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Enter complaint title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </Form.Group>

                {/* Description */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold text-success">
                    Description
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    placeholder="Describe the issue in detail"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </Form.Group>

                {/* Location */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold text-success">
                    Location
                  </Form.Label>
                  <div className="d-flex">
                    <Form.Control
                      type="text"
                      placeholder="Enter or fetch location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                    <Button
                      variant="success"
                      className="ms-2 px-3 rounded-pill"
                      onClick={handleGetLocation}
                    >
                      📍 Get Location
                    </Button>
                  </div>
                </Form.Group>

                {/* Upload Photo */}
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold text-success">
                    Upload Photo
                  </Form.Label>
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhoto(e.target.files[0])}
                    required
                  />
                </Form.Group>

                {/* Submit Button */}
                <div className="text-center mt-4">
                  <Button
                    type="submit"
                    variant="success"
                    disabled={loading}
                    className="px-5 py-2 rounded-pill fw-bold"
                    style={{
                      background: "linear-gradient(90deg, #2e7d32, #66bb6a)",
                      border: "none",
                    }}
                  >
                    {loading ? (
                      <>
                        <Spinner animation="border" size="sm" /> Submitting...
                      </>
                    ) : (
                      "Submit Complaint"
                    )}
                  </Button>
                </div>
              </Form>
            </>
          ) : (
            // ✅ Success Message
            <div className="text-center py-5">
              <Alert
                variant="success"
                className="rounded-4 shadow-sm border-0 p-4"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(76,175,80,0.1), rgba(129,199,132,0.3))",
                }}
              >
                <h4 className="fw-bold text-success">
                  🎉 Complaint Submitted Successfully!
                </h4>
                <p className="mb-3 text-secondary">
                  Your complaint has been sent to the authorities. Thank you for
                  helping keep our city clean 🌏
                </p>
                <Button
                  variant="success"
                  onClick={handleNewComplaint}
                  className="px-4 rounded-pill"
                >
                  Submit Another Complaint
                </Button>
              </Alert>
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
