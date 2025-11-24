import React from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

export default function PickerDashboard() {
  const navigate = useNavigate();

  // ✅ Logout function
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ✅ Reusable Card
  function DashboardCard({ icon, title, description, path }) {
    return (
      <Col xs={12} sm={6} md={3} className="mb-4">
        <Card
          className="shadow-lg border-0 rounded-4 text-center bg-light bg-opacity-75 hover-card"
          onClick={() => navigate(path)}
          style={{
            cursor: "pointer",
            transition: "transform 0.3s, box-shadow 0.3s",
          }}
        >
          <Card.Body>
            <div style={{ fontSize: "45px" }}>{icon}</div>
            <Card.Title className="fw-bold text-success mt-2">{title}</Card.Title>
            <p className="text-muted small">{description}</p>
          </Card.Body>
        </Card>
      </Col>
    );
  }

  return (
    <div
      className="min-vh-100 d-flex flex-column"
      style={{
        backgroundImage:
          "linear-gradient(rgba(33, 150, 83, 0.6), rgba(46, 204, 113, 0.6)), url('https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?auto=format&fit=crop&w=1920&q=80')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* 🌿 Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-success bg-opacity-75 px-4">
        <a className="navbar-brand fw-bold text-white" href="#">
          ♻️ Smart Waste
        </a>
        <div className="ms-auto">
          <Button
            variant="outline-light"
            size="sm"
            className="rounded-pill px-3"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </div>
      </nav>

      {/* 🌼 Welcome Section */}
      <Container className="text-center text-white mt-5">
        <h2 className="fw-bold">Welcome, Picker 🚛</h2>
        <p className="lead text-light">
          Manage your assigned pickups and help keep the environment clean.
        </p>
      </Container>

      {/* 🌍 Dashboard Cards */}
      <Container className="mt-4 mb-5">
        <Row className="justify-content-center">
          <DashboardCard
            icon="🚛"
            title="Assigned Pickups"
            description="View and manage your pickup tasks"
            path="/picker/pickups"
          />
          <DashboardCard
            icon="🧾"
            title="Assigned Complaints"
            description="Resolve complaints assigned by admin"
            path="/picker/assigned-complaints"
          />
          <DashboardCard
            icon="🔔"
            title="Notifications"
            description="Stay updated with admin messages"
            path="/picker/notifications"
          />
          <DashboardCard
            icon="💰"
            title="Rewards"
            description="View your earned rewards and bonuses"
            path="/picker/rewards"
          />
          <DashboardCard
  icon="🌿"
  title="Assigned Areas"
  description="View and clean suggested areas"
  path="/picker/assigned-areas"
/>
        </Row>
      </Container>

      <style>{`
        .hover-card:hover {
          transform: translateY(-5px) scale(1.05);
          box-shadow: 0 12px 25px rgba(0, 0, 0, 0.2);
        }
      `}</style>
    </div>
  );
}
