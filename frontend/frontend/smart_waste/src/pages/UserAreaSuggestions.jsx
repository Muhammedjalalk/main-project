import React, { useState } from "react";
import { Container, Card, Form, Button } from "react-bootstrap";
import { toast } from "react-toastify";
import API from "../api";

export default function UserAreaSuggestions() {
  const [areaName, setAreaName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!areaName || !location || !description) {
      toast.error("Please fill in all fields!");
      return;
    }

    setLoading(true);
    try {
      const response = await API.post("/area-suggestions/", {
        area_name: areaName,
        location,
        description,
      });
      toast.success("✅ Area suggestion submitted successfully!");
      setAreaName("");
      setLocation("");
      setDescription("");
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit suggestion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: "700px" }}>
      <Card className="shadow-lg border-0 rounded-4">
        <Card.Body>
          <h3 className="text-success text-center mb-4">📍 Suggest an Area</h3>
          <p className="text-muted text-center mb-4">
            Help keep your city clean! Suggest a place that needs waste pickup or cleaning.
          </p>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Area Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter area name"
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Location</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter location (or nearby landmark)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Describe the issue or reason"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Form.Group>

            <div className="text-center">
              <Button
                variant="success"
                type="submit"
                className="px-4 py-2 rounded-3"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Suggestion"}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
