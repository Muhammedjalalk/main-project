import React, { useState } from "react";
import { Container, Form, Button, Card } from "react-bootstrap";
import { toast } from "react-toastify";
import API from "../api";

export default function SuggestArea() {
  const [areaName, setAreaName] = useState("");
  const [location, setLocation] = useState(""); // ✅ Added
  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("area-suggestions/", {
        area_name: areaName,
        location: location, // ✅ Send location too
        description: description,
      });

      toast.success("✅ Area suggestion submitted successfully!");
      setAreaName("");
      setLocation(""); // ✅ Reset field
      setDescription("");
    } catch (error) {
      console.error(error.response?.data || error.message);
      toast.error("❌ Failed to submit suggestion");
    }
  };

  return (
    <Container
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        backgroundImage: "url('/images/green-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <Card
        className="p-4 shadow-lg rounded-4"
        style={{
          width: "400px",
          backgroundColor: "rgba(255, 255, 255, 0.92)",
        }}
      >
        <h3 className="text-center text-success mb-4">🌿 Suggest Area</h3>

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Area Name</Form.Label>
            <Form.Control
              type="text"
              value={areaName}
              onChange={(e) => setAreaName(e.target.value)}
              placeholder="Enter area name"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Location</Form.Label>
            <Form.Control
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter location (street, area, etc.)"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue briefly"
            />
          </Form.Group>

          <Button type="submit" variant="success" className="w-100">
            Submit Suggestion
          </Button>
        </Form>
      </Card>
    </Container>
  );
}
