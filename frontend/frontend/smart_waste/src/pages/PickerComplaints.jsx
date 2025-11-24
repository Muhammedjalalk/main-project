import React, { useEffect, useState } from "react";
import { Card, Button, Form, Spinner, Container } from "react-bootstrap";
import { toast } from "react-toastify";
import API from "../api";

export default function PickerComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [cleanupNote, setCleanupNote] = useState("");
  const [cleanupLocation, setCleanupLocation] = useState("");
  const [beforePhoto, setBeforePhoto] = useState(null);
  const [afterPhoto, setAfterPhoto] = useState(null);

  // 🧩 Fetch complaints assigned to picker
  const fetchComplaints = async () => {
    try {
      const res = await API.get("/complaints/");
      // Only show complaints assigned to the logged-in picker
      setComplaints(res.data.filter(c => c.status === "Assigned"));
    } catch (error) {
      console.error(error);
      toast.error("Failed to load complaints.");
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // 📍 Capture live location
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCleanupLocation(`${latitude}, ${longitude}`);
        toast.success("Location captured successfully!");
      },
      () => toast.error("Unable to fetch location. Enable GPS.")
    );
  };

  // 🧾 Submit cleanup verification
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return toast.warn("Select a complaint first.");

    const formData = new FormData();
    formData.append("cleanup_note", cleanupNote);
    formData.append("cleanup_location", cleanupLocation);
    if (beforePhoto) formData.append("before_photo", beforePhoto);
    if (afterPhoto) formData.append("after_photo", afterPhoto);
    formData.append("status", "Cleaned"); // ✅ backend will mark as "Cleaned"

    try {
      setLoading(true);
      await API.patch(`/complaints/${selectedComplaint.id}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Cleanup verification sent to admin!");
      setSelectedComplaint(null);
      setCleanupNote("");
      setCleanupLocation("");
      setBeforePhoto(null);
      setAfterPhoto(null);
      fetchComplaints();
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit verification.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="mt-4">
      <h3 className="text-center mb-3">🧹 Assigned Complaints</h3>

      {selectedComplaint ? (
        <Card className="p-4 shadow-lg border-0">
          <h5>Complaint: {selectedComplaint.title}</h5>
          <p><strong>Location:</strong> {selectedComplaint.location}</p>
          <p><strong>Description:</strong> {selectedComplaint.description}</p>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Cleanup Note</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={cleanupNote}
                onChange={(e) => setCleanupNote(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Cleanup Location</Form.Label>
              <div className="d-flex">
                <Form.Control
                  type="text"
                  value={cleanupLocation}
                  onChange={(e) => setCleanupLocation(e.target.value)}
                  placeholder="Enter or fetch location"
                />
                <Button variant="outline-primary" className="ms-2" onClick={handleGetLocation}>
                  Get Location
                </Button>
              </div>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Before Cleanup Photo</Form.Label>
              <Form.Control type="file" onChange={(e) => setBeforePhoto(e.target.files[0])} />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>After Cleanup Photo</Form.Label>
              <Form.Control type="file" onChange={(e) => setAfterPhoto(e.target.files[0])} />
            </Form.Group>

            <Button type="submit" variant="success" disabled={loading}>
              {loading ? <Spinner size="sm" /> : "Submit Verification"}
            </Button>
            <Button
              variant="secondary"
              className="ms-2"
              onClick={() => setSelectedComplaint(null)}
            >
              Cancel
            </Button>
          </Form>
        </Card>
      ) : (
        complaints.map((c) => (
          <Card key={c.id} className="p-3 mb-3 shadow-sm">
            <h5>{c.title}</h5>
            <p>{c.description}</p>
            <p><strong>Status:</strong> {c.status}</p>
            <Button variant="info" onClick={() => setSelectedComplaint(c)}>
              Verify Cleanup
            </Button>
          </Card>
        ))
      )}
    </Container>
  );
}
