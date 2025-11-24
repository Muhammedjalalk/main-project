import React from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Button } from "react-bootstrap";

export default function UserDashboard() {
  const navigate = useNavigate();

  // ✅ Logout function
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ✅ Define the DashboardCard *before using it*
  function DashboardCard({ icon, title, description, path }) {
    return (
      <Col xs={12} sm={6} md={3} className="mb-3">
        <Card
          className="shadow-sm border-0 rounded-4 text-center"
          onClick={() => navigate(path)}
          style={{ cursor: "pointer", backgroundColor: "#f9fdf9" }}
        >
          <Card.Body>
            <div style={{ fontSize: "40px" }}>{icon}</div>
            <Card.Title>{title}</Card.Title>
            <p className="text-muted small">{description}</p>
          </Card.Body>
        </Card>
      </Col>
    );
  }

  // ✅ Main layout
  return (
    <div
      style={{
        backgroundImage: "url('https://images.unsplash.com/photo-1506744038136-46273834b3fb')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
        color: "#fff",
      }}
    >
      <Container className="py-5 text-center">
        <h2 className="fw-bold text-success mb-2">🌿 User Dashboard</h2>
        <h5 className="text-light mb-4">Welcome, User!</h5>

        <Row className="justify-content-center">
          <DashboardCard
            icon="🗑️"
            title="Request Pickup"
            description="Request waste pickup for your area"
            path="/user/pickups"
          />
          <DashboardCard
            icon="📸"
            title="Report Complaint"
            description="Report waste or collection issues"
            path="/user/complaints"
          />
          <DashboardCard
            icon="🏆"
            title="My Rewards"
            description="Track your reward points"
            path="/user/rewards"
          />
          <DashboardCard
            icon="🔔"
            title="Notifications"
            description="View important updates"
            path="/user/notifications"
          />
          <DashboardCard
            icon="📍"
            title="Suggest Area"
            description="Recommend an area that needs cleaning"
            path="/user/area-suggestions"
          />
        </Row>

        <Button
          variant="success"
          className="mt-5 px-4 py-2 rounded-3"
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Container>
    </div>
  );
}
